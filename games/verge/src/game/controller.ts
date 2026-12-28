import {
  GRAZE_EDGE_TILES,
  MODIFIER,
  SCORE,
  TAP_LOCKOUT_MS,
} from "../config";
import type {
  Heading,
  Phase,
  RunRequest,
  Segment,
  Track,
  TurnTier,
  Vec,
} from "../core";
import {
  applyTurnToCombo,
  cornerOffset,
  createCombo,
  createTrack,
  difficultyAt,
  earlyLateLabel,
  endlessLevelAtTurns,
  ensureSegmentsAhead,
  framePosition,
  headingVector,
  lateralPush,
  otherHeading,
  segmentPoint,
  slidingOffset,
  speedFactor,
  supportAt,
  turnPoints,
  turnTier,
  type Combo,
} from "../systems";
import type { GameEvent, GameEventListener } from "./events";

// Runtime state owner. No DOM, canvas, clock or storage here:
// time arrives as dt, taps arrive as method calls, and everything
// the outside world needs leaves as typed events or the snapshot.

export interface ScoreBreakdown {
  distance: number;
  turns: number;
  graze: number;
  sparks: number;
  bonus: number;
}

export interface RunResult {
  score: number;
  breakdown: ScoreBreakdown;
  level: number;
  turns: number;
  perfects: number;
  sparks: number;
  fallTurn: number;
  feedback: string;
  finished: boolean;
}

export interface GameSnapshot {
  phase: Phase;
  mode: RunRequest["mode"];
  level: number;
  difficultyLevel: number;
  seed: string;
  beatScore: number | null;
  fallTurnFlag: number | null;
  track: Track;
  ball: Vec;
  heading: Heading;
  segmentIndex: number;
  score: number;
  combo: Combo;
  turns: number;
  perfects: number;
  sparks: number;
  progress: number;
  timeSeconds: number;
  fallProgress: number;
  fallSide: number;
  lean: number;
  grazing: boolean;
  result: RunResult | null;
}

const SUBSTEP_TILES = 0.02;
const FALL_SECONDS = 0.55;
const GRAZE_EVENT_INTERVAL_SECONDS = 0.18;

export class GameController {
  private listeners = new Set<GameEventListener>();
  private extendTrack: (count: number) => void = () => undefined;

  private request: RunRequest = {
    mode: "levels", level: 1, seed: "level-1",
    beatScore: null, fallTurn: null,
  };
  private phase: Phase = "ready";
  private track!: Track;
  private ball: Vec = { u: 0, v: 0 };
  private heading: Heading = "u";
  private segmentIndex = 0;
  private score = 0;
  private breakdown: ScoreBreakdown = {
    distance: 0, turns: 0, graze: 0, sparks: 0, bonus: 0,
  };
  private combo: Combo = createCombo();
  private turns = 0;
  private perfects = 0;
  private sparksCollected = 0;
  private timeSeconds = 0;
  private lastTapMs = -Infinity;
  private lastTurnOffsetTiles = 0;
  private lastTurnAtSeconds = -Infinity;
  private drift: Vec = { u: 0, v: 0 };
  private previousSlidingOffset = 0;
  private grazeEventCooldown = 0;
  private fallProgress = 0;
  private fallSide = 1;
  private lean = 0;
  private grazing = false;
  private result: RunResult | null = null;
  private announcedLevel = 1;

  constructor() {
    this.loadRun(this.request);
  }

  on(listener: GameEventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(event: GameEvent): void {
    for (const listener of this.listeners) listener(event);
  }

  loadRun(request: RunRequest): void {
    this.request = request;
    const created = createTrack(request.mode, request.level, request.seed);
    this.track = created.track;
    this.extendTrack = created.extend;
    this.phase = "ready";
    this.ball = { u: 0, v: 0 };
    this.heading = "u";
    this.segmentIndex = 0;
    this.score = 0;
    this.breakdown = {
      distance: 0, turns: 0, graze: 0, sparks: 0, bonus: 0,
    };
    this.combo = createCombo();
    this.turns = 0;
    this.perfects = 0;
    this.sparksCollected = 0;
    this.timeSeconds = 0;
    this.lastTapMs = -Infinity;
    this.lastTurnOffsetTiles = 0;
    this.lastTurnAtSeconds = -Infinity;
    this.drift = { u: 0, v: 0 };
    this.previousSlidingOffset = 0;
    this.fallProgress = 0;
    this.lean = 0;
    this.result = null;
    this.announcedLevel = this.difficultyLevel();
  }

  get currentRequest(): RunRequest {
    return this.request;
  }

  get currentPhase(): Phase {
    return this.phase;
  }

  difficultyLevel(): number {
    if (this.request.mode === "levels") return this.request.level;
    return endlessLevelAtTurns(this.turns);
  }

  start(): void {
    if (this.phase !== "ready") return;
    this.phase = "playing";
    this.emit({ type: "started" });
  }

  pause(): void {
    if (this.phase === "playing") this.phase = "paused";
  }

  resume(): void {
    if (this.phase === "paused") this.phase = "playing";
  }

  // One tap. In ready it starts; in play it turns; the caller owns
  // pause, restart guard and button routing so a resume tap or a
  // death tap can never turn the ball by accident.
  tap(nowMs: number): void {
    if (this.phase === "ready") {
      this.start();
      this.lastTapMs = nowMs;
      return;
    }
    if (this.phase !== "playing") return;
    if (nowMs - this.lastTapMs < TAP_LOCKOUT_MS) return;
    this.lastTapMs = nowMs;
    this.turn();
  }

  private currentSegment(): Segment {
    return this.track.segments[this.segmentIndex]!;
  }

  // The corner the player is aiming at: the nearest segment end
  // along the current heading. Support may already have moved to
  // the next segment on a late turn, so this is not always the
  // segment under the ball.
  private cornerSegment(): Segment {
    let best = this.currentSegment();
    let bestDistance = Infinity;
    for (let i = this.segmentIndex - 1; i <= this.segmentIndex + 1; i += 1) {
      const candidate = this.track.segments[i];
      if (!candidate || candidate.heading !== this.heading) continue;
      const distance = Math.abs(cornerOffset(candidate, this.ball));
      if (distance < bestDistance) {
        bestDistance = distance;
        best = candidate;
      }
    }
    return best;
  }

  private turn(): void {
    const segment = this.cornerSegment();
    const offset = cornerOffset(segment, this.ball);
    const tier: TurnTier = turnTier(offset);
    const oldHeading = this.heading;
    this.heading = otherHeading(this.heading);
    this.turns += 1;
    this.lastTurnOffsetTiles = offset;
    this.lastTurnAtSeconds = this.timeSeconds;
    if (tier === "perfect") this.perfects += 1;
    this.combo = applyTurnToCombo(this.combo, tier);
    const turnScore = turnPoints(tier) * this.combo.multiplier;
    this.score += turnScore;
    this.breakdown.turns += turnScore;
    this.lean = this.heading === "u" ? 1 : -1;

    // Slick stone: momentum carries the ball along its old heading
    // after the turn, a fixed 0.22 tile of drift, telegraphed by
    // the pale surface and skid marks.
    if (this.currentSegment().modifier === "slick") {
      const old = headingVector(oldHeading);
      const initial = MODIFIER.slickDriftTiles
        / MODIFIER.slickDriftTauSeconds;
      this.drift = { u: old.u * initial, v: old.v * initial };
    }

    const level = this.difficultyLevel();
    if (level > this.announcedLevel) {
      this.announcedLevel = level;
      this.emit({ type: "levelUp", level });
    }
    this.emit({
      type: "turn",
      tier,
      multiplier: this.combo.multiplier,
      at: { ...this.ball },
    });
  }

  update(dtSeconds: number): void {
    if (this.phase === "falling") {
      this.fallProgress = Math.min(
        1, this.fallProgress + dtSeconds / FALL_SECONDS);
      if (this.fallProgress >= 1) this.phase = "gameover";
      return;
    }
    if (this.phase !== "playing") return;

    const speed = this.currentSpeed();
    const steps = Math.max(
      1, Math.ceil((speed * dtSeconds) / SUBSTEP_TILES));
    const stepDt = dtSeconds / steps;
    for (let i = 0; i < steps && this.phase === "playing"; i += 1) {
      this.step(stepDt);
    }
    this.lean *= Math.exp(-dtSeconds / 0.07);
  }

  private currentSpeed(): number {
    const difficulty = difficultyAt(this.difficultyLevel());
    return difficulty.speedTilesPerSecond
      * speedFactor(this.currentSegment());
  }

  private step(dt: number): void {
    this.timeSeconds += dt;
    const segment = this.currentSegment();
    const speed = this.currentSpeed();
    const dir = headingVector(this.heading);

    this.ball.u += dir.u * speed * dt;
    this.ball.v += dir.v * speed * dt;
    const distanceScore = speed * dt * SCORE.distancePerTile;
    this.score += distanceScore;
    this.breakdown.distance += distanceScore;

    // Slick drift decays exponentially; total drift is fixed.
    this.ball.u += this.drift.u * dt;
    this.ball.v += this.drift.v * dt;
    const decay = Math.exp(-dt / MODIFIER.slickDriftTauSeconds);
    this.drift.u *= decay;
    this.drift.v *= decay;

    // Wind pushes sideways along the lane axis.
    const push = lateralPush(segment);
    if (push !== 0) {
      if (segment.heading === "u") this.ball.v += push * dt;
      else this.ball.u += push * dt;
    }

    // A sliding bridge carries the ball with it.
    if (segment.modifier === "sliding") {
      const offset = slidingOffset(segment, this.timeSeconds);
      const delta = offset - this.previousSlidingOffset;
      if (segment.heading === "u") this.ball.v += delta;
      else this.ball.u += delta;
      this.previousSlidingOffset = offset;
    } else {
      this.previousSlidingOffset = 0;
    }

    const support = supportAt(
      this.track, this.ball, this.timeSeconds, this.segmentIndex);
    if (!support.supported || support.segment === null) {
      this.fall(this.cornerSegment(), speed);
      return;
    }
    if (support.segment.index !== this.segmentIndex) {
      this.segmentIndex = support.segment.index;
      ensureSegmentsAhead(this.track, this.extendTrack, this.segmentIndex);
    }

    this.collectSparks(support.segment);
    this.checkPortal(support.segment, support.along, support.lane);
    if (this.phase !== "playing") return;
    this.checkGraze(support.edgeDistance, dt);
    this.checkFinish(support.segment, support.along);
  }

  private collectSparks(segment: Segment): void {
    for (const spark of segment.sparks) {
      if (spark.taken) continue;
      const at = segmentPoint(segment, spark.along, spark.lane);
      const distance = Math.hypot(
        at.u - this.ball.u, at.v - this.ball.v);
      if (distance <= MODIFIER.sparkCollectRadiusTiles) {
        spark.taken = true;
        this.sparksCollected += 1;
        const points = SCORE.spark * this.combo.multiplier;
        this.score += points;
        this.breakdown.sparks += points;
        this.emit({ type: "spark", at, points });
      }
    }
  }

  private checkPortal(
    segment: Segment,
    along: number,
    lane: number,
  ): void {
    if (segment.modifier !== "portal") return;
    if (along < segment.length - 0.6) return;
    if (Math.abs(lane) > MODIFIER.portalRingLaneTiles) return;
    const exit = this.track.segments[Math.round(segment.variant)];
    if (!exit) return;
    this.ball = segmentPoint(exit, 0.4, 0);
    this.heading = exit.heading;
    this.segmentIndex = exit.index;
    this.drift = { u: 0, v: 0 };
    const portalScore = SCORE.portalBonus * this.combo.multiplier;
    this.score += portalScore;
    this.breakdown.bonus += portalScore;
    ensureSegmentsAhead(this.track, this.extendTrack, this.segmentIndex);
    this.emit({ type: "portal", at: { ...this.ball } });
  }

  private checkGraze(edgeDistance: number, dt: number): void {
    this.grazeEventCooldown -= dt;
    this.grazing = edgeDistance >= 0
      && edgeDistance <= GRAZE_EDGE_TILES;
    if (!this.grazing) return;
    const grazeScore = SCORE.grazePerSecond * this.combo.multiplier * dt;
    this.score += grazeScore;
    this.breakdown.graze += grazeScore;
    if (this.grazeEventCooldown <= 0) {
      this.grazeEventCooldown = GRAZE_EVENT_INTERVAL_SECONDS;
      this.emit({ type: "graze", at: { ...this.ball } });
    }
  }

  private checkFinish(segment: Segment, along: number): void {
    if (this.request.mode !== "levels") return;
    if (segment.index !== this.track.finishSegmentIndex) return;
    if (along < this.track.finishAlong) return;
    const finishScore = SCORE.finishBonusBase
      + SCORE.finishBonusPerLevel * this.request.level;
    this.score += finishScore;
    this.breakdown.bonus += finishScore;
    this.phase = "complete";
    this.result = this.buildResult(true, "Ridge complete");
    this.emit({ type: "finished" });
  }

  private fall(segment: Segment, speed: number): void {
    const frame = framePosition(segment, this.ball);
    this.fallSide = frame.lane >= 0 ? 1 : -1;
    this.phase = "falling";
    this.fallProgress = 0;

    const sinceTurn = this.timeSeconds - this.lastTurnAtSeconds;
    let feedback: string;
    if (this.turns > 0 && sinceTurn < 1.2
      && Math.abs(this.lastTurnOffsetTiles) > 0.05) {
      feedback = earlyLateLabel(this.lastTurnOffsetTiles, speed);
    } else if (this.turns === 0 && frame.along > segment.length) {
      feedback = "No turn before the edge";
    } else if (frame.along > segment.length) {
      feedback = earlyLateLabel(frame.along - segment.length, speed);
    } else {
      feedback = "Off the edge";
    }
    this.result = this.buildResult(false, feedback);
    this.emit({ type: "fell", at: { ...this.ball } });
  }

  private buildResult(finished: boolean, feedback: string): RunResult {
    return {
      score: Math.floor(this.score),
      breakdown: {
        distance: Math.floor(this.breakdown.distance),
        turns: Math.floor(this.breakdown.turns),
        graze: Math.floor(this.breakdown.graze),
        sparks: Math.floor(this.breakdown.sparks),
        bonus: Math.floor(this.breakdown.bonus),
      },
      level: this.difficultyLevel(),
      turns: this.turns,
      perfects: this.perfects,
      sparks: this.sparksCollected,
      fallTurn: this.turns,
      feedback,
      finished,
    };
  }

  snapshot(): GameSnapshot {
    const progress = this.request.mode === "levels"
      ? Math.min(1, this.turns / Math.max(1, this.track.totalTurns))
      : this.difficultyLevel() / 100;
    return {
      phase: this.phase,
      mode: this.request.mode,
      level: this.request.level,
      difficultyLevel: this.difficultyLevel(),
      seed: this.request.seed,
      beatScore: this.request.beatScore,
      fallTurnFlag: this.request.fallTurn,
      track: this.track,
      ball: { ...this.ball },
      heading: this.heading,
      segmentIndex: this.segmentIndex,
      score: Math.floor(this.score),
      combo: { ...this.combo },
      turns: this.turns,
      perfects: this.perfects,
      sparks: this.sparksCollected,
      progress,
      timeSeconds: this.timeSeconds,
      fallProgress: this.fallProgress,
      fallSide: this.fallSide,
      lean: this.lean,
      grazing: this.grazing,
      result: this.result,
    };
  }

  // Dev hooks, only wired behind ?dev=1 by the app layer.
  devForceFinish(): void {
    if (this.request.mode !== "levels") return;
    const last = this.track.segments[this.track.finishSegmentIndex]!;
    this.ball = segmentPoint(last, this.track.finishAlong - 0.05, 0);
    this.heading = last.heading;
    this.segmentIndex = last.index;
    if (this.phase === "ready") this.start();
  }

  devForceFall(): void {
    if (this.phase === "ready") this.start();
    this.ball = { u: this.ball.u + 3, v: this.ball.v + 3 };
  }
}

export function createGameController(): GameController {
  return new GameController();
}
