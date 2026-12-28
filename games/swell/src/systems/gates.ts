import { TUNING } from "../config";
import { clamp, lerp, mulberry32 } from "../core";
import type { Gate, GateGeometry, GateSpec, Layout } from "../core";

// Gap height as a fraction of viewport height, by gate number
// (1-based). Gates 1 to 5 are a gentle on-ramp anyone can clear;
// the squeeze to 22% is where mastery lives.
export function gapFracForGate(gateNumber: number): number {
  if (gateNumber <= 5) return lerp(0.58, 0.5, (gateNumber - 1) / 4);
  if (gateNumber <= 15) return lerp(0.46, 0.34, (gateNumber - 6) / 9);
  if (gateNumber <= 30) return lerp(0.3, 0.26, (gateNumber - 16) / 14);
  return Math.max(0.22, lerp(0.24, 0.22, Math.min(1, (gateNumber - 31) / 19)));
}

export function speedFactorForGate(gateNumber: number): number {
  let factor = 1;
  if (gateNumber > 5) {
    factor *= Math.pow(
      TUNING.speedGrowthEarly,
      Math.min(gateNumber, 15) - 5,
    );
  }
  if (gateNumber > 15) {
    factor *= Math.pow(TUNING.speedGrowthLate, gateNumber - 15);
  }
  return Math.min(TUNING.speedFactorCap, factor);
}

export function intervalForGate(gateNumber: number): number {
  const t = clamp((gateNumber - 1) / 29, 0, 1);
  return lerp(TUNING.intervalStart, TUNING.intervalEnd, t);
}

export function gateWidth(layout: Layout): number {
  return TUNING.gateWidth * layout.radiusScale;
}

export function gateSpacing(gateNumber: number, layout: Layout): number {
  const speed = TUNING.baseSpeed * layout.unit * speedFactorForGate(gateNumber);
  return speed * intervalForGate(gateNumber);
}

export function scrollSpeed(gatesPassed: number, layout: Layout): number {
  return (
    TUNING.baseSpeed *
    layout.unit *
    speedFactorForGate(Math.max(1, gatesPassed + 1))
  );
}

export function gateGeometry(gate: Gate, layout: Layout): GateGeometry {
  const gapHeight = gate.spec.gapFrac * layout.h;
  const centerY = gate.spec.centerFrac * layout.h;
  return {
    gapTop: centerY - gapHeight / 2,
    gapBottom: centerY + gapHeight / 2,
    centerY,
    gapHeight,
  };
}

export function gemPosition(
  gate: Gate,
  layout: Layout,
): { x: number; y: number } {
  const geo = gateGeometry(gate, layout);
  return {
    x: gate.x + gateWidth(layout) / 2,
    y: geo.centerY + gate.spec.gemOffset * (geo.gapHeight / 2),
  };
}

type GatePattern = "staircase" | "slalom" | "squeeze";

// Gate sequence generator. All positions are fractions of
// viewport height, so a seed plays identically on phone and
// desktop. The RNG call order is a compatibility contract:
// challenge links must replay the exact same gates.
export class GateGenerator {
  private readonly rng: () => number;
  private prevCenter = 0.5;
  private pattern: GatePattern | null = null;
  private patternLeft = 0;
  private patternDir = 1;

  constructor(seed: number) {
    this.rng = mulberry32(seed);
  }

  private pickPattern(): void {
    const roll = this.rng();
    this.pattern = roll < 0.4 ? "staircase" : roll < 0.75 ? "slalom" : "squeeze";
    this.patternLeft = 3 + Math.floor(this.rng() * 3);
    this.patternDir = this.rng() < 0.5 ? -1 : 1;
  }

  private nextCenter(gateNumber: number, gapFrac: number): number {
    let center: number;
    if (gateNumber === 1) center = 0.44; // near start height: just hold a little
    else if (gateNumber === 2) center = 0.56; // gentle dip: let go a little
    else if (gateNumber === 3) center = 0.42;
    else if (gateNumber === 4) center = 0.58;
    else if (gateNumber === 5) center = 0.5;
    else {
      if (gateNumber >= 16 && this.patternLeft <= 0) this.pickPattern();
      const maxDelta = gateNumber < 10 ? 0.16 : gateNumber < 16 ? 0.24 : 0.34;
      let delta: number;
      if (this.patternLeft > 0 && this.pattern === "staircase") {
        delta = this.patternDir * (0.16 + this.rng() * 0.1);
        this.patternLeft -= 1;
      } else if (this.patternLeft > 0 && this.pattern === "slalom") {
        delta = this.patternDir * (0.26 + this.rng() * 0.1);
        this.patternDir = -this.patternDir;
        this.patternLeft -= 1;
      } else if (this.patternLeft > 0 && this.pattern === "squeeze") {
        delta = (this.rng() * 2 - 1) * 0.14;
        this.patternLeft -= 1;
      } else {
        delta = (this.rng() * 2 - 1) * maxDelta;
      }
      center = this.prevCenter + delta;
    }
    if (gateNumber <= 5) center += (this.rng() - 0.5) * 0.02;
    const margin = gapFrac / 2 + 0.06;
    center = clamp(center, Math.max(0.2, margin), Math.min(0.8, 1 - margin));
    this.prevCenter = center;
    return center;
  }

  nextGate(gateNumber: number): GateSpec {
    const gapFrac = gapFracForGate(gateNumber);
    const centerFrac = this.nextCenter(gateNumber, gapFrac);
    const hasGem = gateNumber === 1 ? true : this.rng() < 0.72;
    // Gem sits off-center toward a pillar tip, riskier as gates progress.
    const gemReach = gateNumber <= 5 ? 0.25 : gateNumber <= 15 ? 0.62 : 0.8;
    const gemOffset = (this.rng() * 2 - 1) * gemReach; // -1..1 across the gap
    return { number: gateNumber, gapFrac, centerFrac, hasGem, gemOffset };
  }
}

export function generateGateSpecs(seed: number, count: number): GateSpec[] {
  const generator = new GateGenerator(seed);
  const specs: GateSpec[] = [];
  for (let i = 1; i <= count; i++) specs.push(generator.nextGate(i));
  return specs;
}
