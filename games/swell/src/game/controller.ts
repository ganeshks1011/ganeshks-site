import { COLORS, TIER_COLORS, TUNING } from "../config";
import { clamp } from "../core";
import type {
  DeathCause,
  DeathInfo,
  Floater,
  Gate,
  Layout,
  OrbState,
  Particle,
  Phase,
} from "../core";
import {
  GateGenerator,
  decayShake,
  gateClearance,
  gateGeometry,
  gateSpacing,
  gateWidth,
  gemPoints,
  gemPosition,
  gemTouched,
  grazeKind,
  grazePoints,
  isFatalClearance,
  radiusForSize,
  scrollSpeed,
  stepFloaters,
  stepOrb,
  stepParticles,
  tierForSize,
  tooFatPx,
} from "../systems";
import type { GameEvent } from "./events";

export interface GameSnapshot {
  phase: Phase;
  seed: number;
  beatTarget: number | null;
  orb: OrbState;
  gates: Gate[];
  score: number;
  streak: number;
  bestStreakRun: number;
  maxTier: number;
  gatesPassed: number;
  closestGrazeRun: number | null;
  particles: Particle[];
  floaters: Floater[];
  shake: number;
  death: DeathInfo | null;
  isNewBest: boolean;
  targetBeaten: boolean;
  time: number;
  bgOffset: number;
  currentGate: number;
  distanceM: number;
}

export interface ControllerDeps {
  layout: Layout;
  seed: number;
  beatTarget: number | null;
  challengeSeed: number | null;
  random: () => number;
  randomSeed: () => number;
}

export function orbColor(size: number): string {
  return TIER_COLORS[tierForSize(size) - 1] ?? COLORS.white;
}

// Owns all runtime state. Pure systems do the rules; this class
// sequences them exactly as the original single-file game did.
export class GameController {
  private layout: Layout;
  private readonly beatTarget: number | null;
  private readonly challengeSeed: number | null;
  private readonly random: () => number;
  private readonly randomSeed: () => number;

  private phase: Phase = "ready";
  private seed: number;
  private generator: GateGenerator;
  private nextGateNumber = 1;
  private gates: Gate[] = [];
  private orb: OrbState;
  private score = 0;
  private streak = 0;
  private bestStreakRun = 0;
  private maxTier = 1;
  private gatesPassed = 0;
  private closestGrazeRun: number | null = null;
  private particles: Particle[] = [];
  private floaters: Floater[] = [];
  private shake = 0;
  private slowmoLeft = 0;
  private deathTimer = 0;
  private death: DeathInfo | null = null;
  private isNewBest = false;
  private targetBeaten = false;
  private time = 0;
  private bgOffset = 0;
  private distancePx = 0;

  constructor(deps: ControllerDeps) {
    this.layout = deps.layout;
    this.beatTarget = deps.beatTarget;
    this.challengeSeed = deps.challengeSeed;
    this.random = deps.random;
    this.randomSeed = deps.randomSeed;
    this.seed = deps.seed;
    this.generator = new GateGenerator(deps.seed);
    this.orb = this.freshOrb();
    this.spawnInitialGates();
  }

  private freshOrb(): OrbState {
    // Near hover: no lurch on first press.
    return { y: this.layout.h * 0.5, vy: 0, size: TUNING.startSize };
  }

  get snapshot(): GameSnapshot {
    return {
      phase: this.phase,
      seed: this.seed,
      beatTarget: this.beatTarget,
      orb: this.orb,
      gates: this.gates,
      score: this.score,
      streak: this.streak,
      bestStreakRun: this.bestStreakRun,
      maxTier: this.maxTier,
      gatesPassed: this.gatesPassed,
      closestGrazeRun: this.closestGrazeRun,
      particles: this.particles,
      floaters: this.floaters,
      shake: this.shake,
      death: this.death,
      isNewBest: this.isNewBest,
      targetBeaten: this.targetBeaten,
      time: this.time,
      bgOffset: this.bgOffset,
      currentGate: this.currentGateNumber(),
      distanceM: Math.floor(this.distancePx / 50),
    };
  }

  setLayout(layout: Layout): void {
    const oldH = this.layout.h || layout.h;
    this.layout = layout;
    if (oldH > 0) {
      this.orb.y = clamp(this.orb.y * (layout.h / oldH), 0, layout.h);
    }
  }

  setIsNewBest(isNewBest: boolean): void {
    this.isNewBest = isNewBest;
  }

  // A press anywhere (mute/share hit-testing lives in the app).
  press(): GameEvent[] {
    if (this.phase === "dying") return [];
    if (this.phase === "ready") return this.startRun();
    if (this.phase === "dead") {
      this.resetRun(this.challengeSeed ?? this.randomSeed());
      return this.startRun();
    }
    return [];
  }

  private startRun(): GameEvent[] {
    this.phase = "playing";
    return [{ type: "runStarted" }];
  }

  private resetRun(seed: number): void {
    this.phase = "ready";
    this.seed = seed;
    this.generator = new GateGenerator(seed);
    this.nextGateNumber = 1;
    this.gates = [];
    this.orb = this.freshOrb();
    this.score = 0;
    this.streak = 0;
    this.bestStreakRun = 0;
    this.maxTier = 1;
    this.gatesPassed = 0;
    this.closestGrazeRun = null;
    this.particles = [];
    this.floaters = [];
    this.shake = 0;
    this.slowmoLeft = 0;
    this.deathTimer = 0;
    this.death = null;
    this.isNewBest = false;
    this.targetBeaten = false;
    this.time = 0;
    this.bgOffset = 0;
    this.distancePx = 0;
    this.spawnInitialGates();
  }

  private addGate(x: number): void {
    const spec = this.generator.nextGate(this.nextGateNumber);
    this.nextGateNumber += 1;
    this.gates.push({
      spec,
      x,
      passed: false,
      minClearance: Infinity,
      gemTaken: false,
    });
  }

  private spawnInitialGates(): void {
    // First gate starts off-screen: about 1.6s of clear air to
    // learn hold/release before anything can kill you. It used
    // to arrive in about 0.7s (Dec 23 retune).
    let x = this.layout.w + TUNING.firstGateClearancePx;
    while (x < this.layout.w + gateSpacing(this.nextGateNumber, this.layout)) {
      this.addGate(x);
      x += gateSpacing(this.nextGateNumber, this.layout);
    }
  }

  private topUpGates(): void {
    let last = this.gates[this.gates.length - 1];
    while (
      !last ||
      last.x < this.layout.w + gateSpacing(this.nextGateNumber, this.layout)
    ) {
      const x = last
        ? last.x + gateSpacing(this.nextGateNumber, this.layout)
        : this.layout.w + TUNING.firstGateClearancePx;
      this.addGate(x);
      last = this.gates[this.gates.length - 1];
    }
  }

  private currentGateNumber(): number {
    for (const gate of this.gates) {
      if (!gate.passed) return gate.spec.number;
    }
    return this.nextGateNumber;
  }

  update(dt: number, holding: boolean): GameEvent[] {
    const events: GameEvent[] = [];
    this.time += dt;
    this.particles = stepParticles(this.particles, dt, this.layout);
    this.floaters = stepFloaters(this.floaters, dt, this.layout);
    this.shake = decayShake(this.shake, dt);

    if (this.phase === "ready") {
      this.orb.y =
        this.layout.h * 0.5 + Math.sin(this.time * 2.2) * 10 * this.layout.unit;
      this.orb.size = 0.3 + Math.sin(this.time * 2.2) * 0.12;
    } else if (this.phase === "playing") {
      const scale = this.slowmoLeft > 0 ? TUNING.razorSlowmoScale : 1;
      if (this.slowmoLeft > 0) this.slowmoLeft -= dt;
      // Fixed 120Hz substeps keep collision and graze math honest.
      let remaining = dt * scale;
      while (remaining > 0 && this.phase === "playing") {
        const slice = Math.min(TUNING.physicsStepSeconds, remaining);
        this.updatePlaying(slice, holding, events);
        remaining -= slice;
      }
    } else if (this.phase === "dying") {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) this.phase = "dead";
    }
    return events;
  }

  private updatePlaying(
    dt: number,
    holding: boolean,
    events: GameEvent[],
  ): void {
    const layout = this.layout;
    stepOrb(this.orb, holding, dt, layout.unit);
    const tier = tierForSize(this.orb.size);
    if (tier > this.maxTier) this.maxTier = tier;
    const radius = radiusForSize(this.orb.size, layout.radiusScale);

    const speed = scrollSpeed(this.gatesPassed, layout);
    this.bgOffset = (this.bgOffset + speed * dt) % 48;
    this.distancePx += speed * dt;

    for (const gate of this.gates) gate.x -= speed * dt;
    while (
      this.gates.length &&
      (this.gates[0]?.x ?? 0) + gateWidth(layout) < -TUNING.gateCullMarginPx
    ) {
      this.gates.shift();
    }
    this.topUpGates();

    // Trail at high tiers: being fat should look fast and dangerous.
    if (tier >= 4 && !holding && this.random() < 0.3) {
      this.particles.push({
        x: layout.orbX - radius * 1.15,
        y: this.orb.y + (this.random() - 0.5) * radius,
        vx: -speed * 0.55,
        vy: (this.random() - 0.5) * 30,
        life: 0.32,
        age: 0,
        radius: 2 + this.random() * 3,
        color: "#bfe8ea",
      });
    }

    if (this.orb.y - radius <= 0) {
      this.orb.y = radius;
      this.die("ceiling", null, null, events);
      return;
    }
    if (this.orb.y + radius >= layout.h) {
      this.orb.y = layout.h - radius;
      this.die("floor", null, null, events);
      return;
    }

    for (const gate of this.gates) {
      if (gate.passed) continue;
      const geo = gateGeometry(gate, layout);
      const width = gateWidth(layout);

      this.collectGemIfTouched(gate, radius, tier, events);

      const overlapsX =
        gate.x - radius < layout.orbX && layout.orbX < gate.x + width + radius;
      if (overlapsX) {
        const clearance = gateClearance(gate, geo, layout, this.orb.y, radius);
        if (clearance < gate.minClearance) gate.minClearance = clearance;

        if (isFatalClearance(clearance)) {
          this.die("pillar", gate, tooFatPx(geo, this.orb.y, radius), events);
          return;
        }
      }

      if (gate.x + width < layout.orbX - radius) {
        this.passGate(gate, tier, events);
      }
    }

    if (
      this.beatTarget !== null &&
      !this.targetBeaten &&
      this.score > this.beatTarget
    ) {
      this.targetBeaten = true;
      this.addFloater(
        "TARGET BEATEN",
        layout.orbX + 70,
        this.orb.y - radius - 26,
        COLORS.targetGreen,
        22,
      );
      events.push({ type: "targetBeaten" });
    }
  }

  private collectGemIfTouched(
    gate: Gate,
    radius: number,
    tier: number,
    events: GameEvent[],
  ): void {
    if (!gate.spec.hasGem || gate.gemTaken) return;
    const gem = gemPosition(gate, this.layout);
    if (!gemTouched(gem, this.layout, this.orb.y, radius)) return;

    gate.gemTaken = true;
    const points = gemPoints(tier, this.streak);
    this.score += points;
    if (tier >= 3) this.bumpStreak();
    this.addFloater("+" + points, gem.x, gem.y - 18, COLORS.gem, 20);
    this.spawnParticles(gem.x, gem.y, 12, COLORS.gem, 170 * this.layout.unit);
    events.push({ type: "gemCollected", tier });
  }

  private bumpStreak(): void {
    this.streak += 1;
    if (this.streak > this.bestStreakRun) this.bestStreakRun = this.streak;
  }

  private passGate(gate: Gate, tier: number, events: GameEvent[]): void {
    gate.passed = true;
    this.gatesPassed += 1;
    this.score += TUNING.gatePoints;

    const clearance = gate.minClearance;
    if (isFinite(clearance) && clearance >= 0) {
      const rounded = Math.round(clearance);
      if (this.closestGrazeRun === null || rounded < this.closestGrazeRun) {
        this.closestGrazeRun = rounded;
      }
    }

    const kind = grazeKind(clearance);
    if (kind !== "none") {
      const razor = kind === "razor";
      const points = grazePoints(kind);
      this.score += points;
      this.bumpStreak();
      this.addFloater(
        (razor ? "RAZOR! +" : "CLOSE! +") + points,
        this.layout.orbX + 64,
        this.orb.y -
          radiusForSize(this.orb.size, this.layout.radiusScale) -
          22,
        razor ? COLORS.accentPink : COLORS.accentCyan,
        razor ? 30 : 24,
      );
      this.spawnParticles(
        this.layout.orbX,
        this.orb.y,
        razor ? 20 : 10,
        razor ? COLORS.accentPink : COLORS.accentCyan,
        220 * this.layout.unit,
      );
      if (razor) {
        this.shake = Math.max(this.shake, 6);
        this.slowmoLeft = TUNING.razorSlowmoSeconds;
      }
      events.push({ type: "grazed", razor });
    } else if (tier <= 2) {
      // Tiny and safe: the streak dies. Safe play must not pay.
      this.streak = 0;
    }
    events.push({ type: "gatePassed", streak: this.streak });
  }

  private die(
    cause: DeathCause,
    gate: Gate | null,
    tooFat: number | null,
    events: GameEvent[],
  ): void {
    const tier = tierForSize(this.orb.size);
    const gateNumber = gate ? gate.spec.number : this.currentGateNumber();
    let line: string;
    if (cause === "pillar" && tooFat !== null) {
      line = `Popped at x${tier}, ${tooFat}px too puffed for Gate ${gateNumber}`;
    } else if (cause === "pillar") {
      line = `Hit Gate ${gateNumber} at x${tier}. Exhaled too late.`;
    } else if (cause === "floor") {
      line = `Sank at x${tier} before Gate ${gateNumber}. Hold sooner.`;
    } else {
      line = `Puffed into the surface at x${tier} before Gate ${gateNumber}.`;
    }

    this.death = { cause, gate: gateNumber, tier, line, score: this.score };
    this.phase = "dying";
    this.deathTimer = TUNING.deathFreezeSeconds;
    this.shake = Math.max(this.shake, 10);
    this.spawnParticles(
      this.layout.orbX,
      this.orb.y,
      42,
      orbColor(this.orb.size),
      340 * this.layout.unit,
    );
    this.spawnParticles(
      this.layout.orbX,
      this.orb.y,
      18,
      COLORS.white,
      200 * this.layout.unit,
    );
    events.push({
      type: "died",
      death: this.death,
      bestStreakRun: this.bestStreakRun,
      closestGrazeRun: this.closestGrazeRun,
    });
  }

  private spawnParticles(
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number,
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = this.random() * Math.PI * 2;
      const velocity = (0.3 + this.random() * 0.7) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: 0.45 + this.random() * 0.4,
        age: 0,
        radius: 2 + this.random() * 3.5,
        color,
      });
    }
  }

  private addFloater(
    text: string,
    x: number,
    y: number,
    color: string,
    size: number,
  ): void {
    this.floaters.push({ text, x, y, color, size, age: 0, life: 0.85 });
  }

  // Test/screenshot hooks, only reachable behind ?dev=1.
  devSetScore(score: number): void {
    this.score = score;
  }

  devKill(events: GameEvent[]): void {
    if (this.phase === "playing") this.die("floor", null, null, events);
  }
}
