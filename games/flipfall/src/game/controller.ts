import { TUNING } from "../config";
import type {
  BlockSide,
  GamePhase,
  Layout,
  Obstacle,
  Orb,
  PlayerState,
  Rng,
  RunStats,
  Star,
} from "../core";
import {
  applyBonus,
  collectsOrb,
  emptyStreak,
  flipPlayer,
  hitsObstacle,
  isCloseCall,
  milestoneForScore,
  paletteIndexForScore,
  passClearance,
  planSpawn,
  scrollSpeed,
  stepPlayer,
  tickStreak,
} from "../systems";
import type { StreakState } from "../systems";
import type { GameEvent } from "./events";

export interface GameSnapshot {
  phase: GamePhase;
  score: number;
  streak: StreakState;
  paletteIndex: number;
  speed: number;
  distance: number;
  stats: RunStats;
  player: PlayerState;
  obstacles: readonly Obstacle[];
  orbs: readonly Orb[];
  stars: readonly Star[];
}

const STAR_IDLE_SPEED = TUNING.idleScrollSpeed;
const STAR_MIN_RADIUS = 0.4;
const STAR_RADIUS_SPAN = 1.8;
const STAR_MIN_LAYER = 0.15;
const STAR_LAYER_SPAN = 0.7;
const TRAIL_DECAY = 3.2;
const ORB_PULSE_SPEED = 6;
const READY_HINT_SCORE = 2;

// Owns all runtime state for one game instance. Pure systems do
// the rules; this class sequences them and emits events.
export class GameController {
  phase: GamePhase = "ready";
  private layout: Layout;
  private player: PlayerState;
  private obstacles: Obstacle[] = [];
  private orbs: Orb[] = [];
  private stars: Star[] = [];
  private score = 0;
  private streak: StreakState = emptyStreak();
  private speed: number = TUNING.startSpeed;
  private elapsed = 0;
  private distance = 0;
  private spawnIn = 0;
  private paletteIndex = 0;
  private milestonesShown = new Set<number>();
  private stats: RunStats = { orbs: 0, closeCalls: 0, maxStreak: 0, flips: 0 };
  private previousSide: BlockSide | null = null;
  private previousHeightRatio = 0;
  private readyClockMs = 0;

  constructor(
    layout: Layout,
    private readonly rng: Rng,
  ) {
    this.layout = layout;
    this.player = this.freshPlayer();
    this.stars = this.makeStars();
    this.resetRun();
  }

  get snapshot(): GameSnapshot {
    return {
      phase: this.phase,
      score: this.score,
      streak: this.streak,
      paletteIndex: this.paletteIndex,
      speed: this.speed,
      distance: this.distance,
      stats: this.stats,
      player: this.player,
      obstacles: this.obstacles,
      orbs: this.orbs,
      stars: this.stars,
    };
  }

  get showFlipHint(): boolean {
    return this.phase === "playing" && this.score < READY_HINT_SCORE;
  }

  resize(layout: Layout): void {
    const old = this.layout;
    this.layout = layout;
    // Keep the world coherent across rotation/resize: player radius
    // derives from layout, y clamps into the new rails, stars and
    // entities shift by the column movement.
    const dx = layout.left - old.left;
    this.player.y = Math.max(
      layout.ceilY + layout.playerRadius,
      Math.min(layout.floorY - layout.playerRadius, this.player.y),
    );
    for (const obstacle of this.obstacles) obstacle.x += dx;
    for (const orb of this.orbs) orb.x += dx;
    for (const star of this.stars) {
      star.x = (star.x / Math.max(1, old.width)) * layout.width;
      star.y = (star.y / Math.max(1, old.height)) * layout.height;
    }
  }

  start(): GameEvent[] {
    this.resetRun();
    this.phase = "playing";
    return this.flip();
  }

  flip(): GameEvent[] {
    flipPlayer(this.player);
    this.stats.flips += 1;
    return [{ type: "flip", x: this.layout.playerX, y: this.player.y }];
  }

  pause(): boolean {
    if (this.phase !== "playing") return false;
    this.phase = "paused";
    return true;
  }

  resume(): boolean {
    if (this.phase !== "paused") return false;
    this.phase = "playing";
    return true;
  }

  update(dt: number): GameEvent[] {
    const events: GameEvent[] = [];
    this.updateStars(dt);
    if (this.phase === "ready") {
      this.readyClockMs += dt * 1000;
      const bounce =
        Math.abs(Math.sin(this.readyClockMs / TUNING.readyBounceMs)) *
        TUNING.readyBouncePx *
        this.layout.scale;
      this.player.y = this.layout.floorY - this.layout.playerRadius - 5 - bounce;
      return events;
    }
    if (this.phase !== "playing") return events;

    this.elapsed += dt;
    this.speed = scrollSpeed(this.elapsed);
    this.distance += this.speed * dt;
    this.updateStreak(dt, events);
    this.updatePlayer(dt, events);
    this.updateSpawning(dt);
    this.updateObstacles(dt, events);
    if (this.phase === "playing") this.updateOrbs(dt, events);
    return events;
  }

  // Dev/screenshot hooks (only wired up behind ?dev=1).
  devSetScore(score: number): void {
    this.score = score;
    this.paletteIndex = paletteIndexForScore(score);
  }

  devPlaceObstacle(offsetX: number, side: BlockSide, heightRatio: number): void {
    this.obstacles.push({
      x: this.layout.playerX + offsetX,
      width: 48 * this.layout.scale,
      height: this.layout.playHeight * heightRatio,
      side,
      passed: false,
    });
  }

  devPlaceOrbArc(offsetX: number, yRatio: number): void {
    for (let i = 0; i < 4; i++) {
      this.orbs.push({
        x: this.layout.playerX + offsetX + i * TUNING.orbSpacing * this.layout.scale,
        y:
          this.layout.ceilY +
          this.layout.playHeight * yRatio -
          Math.sin((i / 3) * Math.PI) * TUNING.orbArcLift * this.layout.scale,
        radius: TUNING.orbRadius * this.layout.scale,
        taken: false,
        pulse: i,
      });
    }
  }

  devSetStreak(count: number): void {
    this.streak = { count, secondsLeft: TUNING.streakWindowSeconds };
    this.stats.maxStreak = Math.max(this.stats.maxStreak, count);
  }

  devKill(): GameEvent[] {
    if (this.phase !== "playing") return [];
    return this.die();
  }

  private freshPlayer(): PlayerState {
    return {
      y: (this.layout.ceilY + this.layout.floorY) / 2,
      vy: 0,
      gravity: 1,
      squash: 0,
      grounded: false,
      trail: [],
    };
  }

  private makeStars(): Star[] {
    const stars: Star[] = [];
    for (let i = 0; i < TUNING.starCount; i++) {
      stars.push({
        x: this.rng() * this.layout.width,
        y: this.rng() * this.layout.height,
        radius: STAR_MIN_RADIUS + this.rng() * STAR_RADIUS_SPAN,
        layer: STAR_MIN_LAYER + this.rng() * STAR_LAYER_SPAN,
      });
    }
    return stars;
  }

  private resetRun(): void {
    this.player = this.freshPlayer();
    this.obstacles = [];
    this.orbs = [];
    this.score = 0;
    this.streak = emptyStreak();
    this.speed = TUNING.startSpeed;
    this.elapsed = 0;
    this.distance = 0;
    this.spawnIn = this.layout.playWidth * TUNING.firstSpawnRatio;
    this.paletteIndex = 0;
    this.milestonesShown.clear();
    this.stats = { orbs: 0, closeCalls: 0, maxStreak: 0, flips: 0 };
    this.previousSide = null;
    this.previousHeightRatio = 0;
  }

  private updateStars(dt: number): void {
    const speed = this.phase === "playing" ? this.speed : STAR_IDLE_SPEED;
    for (const star of this.stars) {
      star.x -= speed * star.layer * dt;
      if (star.x < -4) {
        star.x = this.layout.width + 4;
        star.y = this.rng() * this.layout.height;
      }
    }
  }

  private updateStreak(dt: number, events: GameEvent[]): void {
    const tick = tickStreak(this.streak, dt);
    this.streak = tick.streak;
    if (tick.expired) events.push({ type: "streakExpired" });
  }

  private updatePlayer(dt: number, events: GameEvent[]): void {
    const result = stepPlayer(this.player, dt, this.layout);
    if (result.landed && result.impactSpeed > 240) {
      events.push({
        type: "land",
        x: this.layout.playerX,
        y: this.player.y + this.player.gravity * this.layout.playerRadius,
        gravity: this.player.gravity,
      });
    }
    this.player.trail.push({
      x: this.layout.playerX,
      y: this.player.y,
      life: 1,
    });
    if (this.player.trail.length > TUNING.trailLength) {
      this.player.trail.shift();
    }
    for (const point of this.player.trail) {
      point.x -= this.speed * dt;
      point.life -= dt * TRAIL_DECAY;
    }
  }

  private updateSpawning(dt: number): void {
    this.spawnIn -= this.speed * dt;
    if (this.spawnIn > 0) return;
    const plan = planSpawn(this.rng, {
      layout: this.layout,
      score: this.score,
      elapsedSeconds: this.elapsed,
      speed: this.speed,
      previousSide: this.previousSide,
      previousHeightRatio: this.previousHeightRatio,
    });
    this.obstacles.push(plan.obstacle);
    this.orbs.push(...plan.orbs);
    this.previousSide = plan.obstacle.side;
    this.previousHeightRatio = plan.heightRatio;
    this.spawnIn = plan.nextGapPx;
  }

  private updateObstacles(dt: number, events: GameEvent[]): void {
    for (const obstacle of this.obstacles) {
      obstacle.x -= this.speed * dt;
      if (
        !obstacle.passed &&
        obstacle.x + obstacle.width < this.layout.playerX - this.layout.playerRadius
      ) {
        obstacle.passed = true;
        this.addScore(1, events);
        const clearance = passClearance(this.player.y, this.layout, obstacle);
        if (isCloseCall(clearance, this.layout.scale)) {
          this.stats.closeCalls += 1;
          this.bonus(events);
          this.addScore(1, events);
          events.push({
            type: "closeCall",
            x: this.layout.playerX + 44,
            y: this.player.y - 58,
            streak: this.streak.count,
          });
        }
      }
      if (hitsObstacle(this.layout.playerX, this.player.y, this.layout, obstacle)) {
        events.push(...this.die());
        return;
      }
    }
    this.obstacles = this.obstacles.filter(
      (obstacle) => obstacle.x + obstacle.width > this.layout.left - 80,
    );
  }

  private updateOrbs(dt: number, events: GameEvent[]): void {
    for (const orb of this.orbs) {
      orb.x -= this.speed * dt;
      orb.pulse += dt * ORB_PULSE_SPEED;
      if (!orb.taken && collectsOrb(this.layout.playerX, this.player.y, this.layout, orb)) {
        orb.taken = true;
        this.stats.orbs += 1;
        this.bonus(events);
        this.addScore(1, events);
        events.push({ type: "orb", x: orb.x, y: orb.y, streak: this.streak.count });
      }
    }
    this.orbs = this.orbs.filter(
      (orb) => !orb.taken && orb.x > this.layout.left - 60,
    );
  }

  private bonus(events: GameEvent[]): void {
    void events;
    this.streak = applyBonus(this.streak);
    this.stats.maxStreak = Math.max(this.stats.maxStreak, this.streak.count);
  }

  private addScore(points: number, events: GameEvent[]): void {
    this.score += points;
    events.push({ type: "score", score: this.score });
    const nextPalette = paletteIndexForScore(this.score);
    if (nextPalette !== this.paletteIndex) {
      this.paletteIndex = nextPalette;
      events.push({ type: "palette", index: nextPalette });
    }
    const milestone = milestoneForScore(this.score);
    if (milestone && !this.milestonesShown.has(this.score)) {
      this.milestonesShown.add(this.score);
      events.push({ type: "milestone", text: milestone });
    }
  }

  private die(): GameEvent[] {
    this.phase = "dead";
    return [
      {
        type: "die",
        x: this.layout.playerX,
        y: this.player.y,
        score: this.score,
      },
    ];
  }
}
