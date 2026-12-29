import { describe, expect, test } from "bun:test";
import { computeLayout } from "../src/core";
import type { OrbState } from "../src/core";
import {
  GateGenerator,
  gapFracForGate,
  generateGateSpecs,
  intervalForGate,
  netAccel,
  pointRectDistance,
  radiusForSize,
  speedFactorForGate,
  stepOrb,
  streakGemMultiplier,
  tierForSize,
  tooFatPx,
  gemPoints,
  grazeKind,
  grazePoints,
  isFatalClearance,
} from "../src/systems";

const layout = computeLayout(390, 844);

describe("physics", () => {
  test("tiny orb cannot climb (anti-camping)", () => {
    expect(netAccel(0)).toBe(800);
    expect(netAccel(0.39)).toBeGreaterThan(0);
  });

  test("hover sits near size 0.47", () => {
    expect(Math.abs(netAccel(0.47))).toBeLessThan(5);
  });

  test("full swell climbs hard", () => {
    expect(netAccel(1)).toBe(-1100);
  });

  test("holding grows the orb over expandSeconds", () => {
    const orb: OrbState = { y: 400, vy: 0, size: 0 };
    stepOrb(orb, true, 0.45, layout.unit);
    expect(orb.size).toBeCloseTo(0.5);
  });

  test("releasing shrinks faster than holding grows", () => {
    const orb: OrbState = { y: 400, vy: 0, size: 1 };
    stepOrb(orb, false, 0.275, layout.unit);
    expect(orb.size).toBeCloseTo(0.5);
  });

  test("vertical speed is capped", () => {
    const orb: OrbState = { y: 400, vy: 10000, size: 0 };
    stepOrb(orb, false, 0.01, layout.unit);
    expect(orb.vy).toBeLessThanOrEqual(380 * layout.unit);
  });

  test("tiers run 1 to 5 across size", () => {
    expect(tierForSize(0)).toBe(1);
    expect(tierForSize(0.35)).toBe(2);
    expect(tierForSize(0.47)).toBe(3);
    expect(tierForSize(1)).toBe(5);
  });

  test("radius lerps min to max", () => {
    expect(radiusForSize(0, 1)).toBe(14);
    expect(radiusForSize(1, 1)).toBe(42);
  });
});

describe("gate ramp (Dec 23 retune, preserved)", () => {
  test("gates 1-5 are wide, then the squeeze arrives", () => {
    expect(gapFracForGate(1)).toBeCloseTo(0.58);
    expect(gapFracForGate(5)).toBeCloseTo(0.5);
    expect(gapFracForGate(15)).toBeCloseTo(0.34);
    expect(gapFracForGate(100)).toBeCloseTo(0.22);
  });

  test("speed is flat through gate 5, then grows to the cap", () => {
    expect(speedFactorForGate(1)).toBe(1);
    expect(speedFactorForGate(5)).toBe(1);
    expect(speedFactorForGate(6)).toBeCloseTo(1.04);
    expect(speedFactorForGate(100)).toBe(2.1);
  });

  test("interval tightens from 2.1s to 1.45s (Dec 28 wider spacing)", () => {
    expect(intervalForGate(1)).toBeCloseTo(2.1);
    expect(intervalForGate(30)).toBeCloseTo(1.45);
    expect(intervalForGate(60)).toBeCloseTo(0.98);
  });
});

describe("seeded gates (challenge link compatibility)", () => {
  test("seed 42 replays the original game's exact sequence", () => {
    // Golden values captured from the pre-refactor single file.
    const specs = generateGateSpecs(42, 5);
    expect(specs[0]?.centerFrac).toBeCloseTo(0.4420220750384033, 12);
    expect(specs[0]?.gemOffset).toBeCloseTo(-0.025854720501229167, 12);
    expect(specs[1]?.centerFrac).toBeCloseTo(0.5670493158698082, 12);
    expect(specs[4]?.hasGem).toBe(false);
    expect(specs[4]?.centerFrac).toBeCloseTo(0.5076411766698584, 12);
  });

  test("same seed, same gates; different seed, different gates", () => {
    expect(generateGateSpecs(7, 20)).toEqual(generateGateSpecs(7, 20));
    expect(generateGateSpecs(7, 20)).not.toEqual(generateGateSpecs(8, 20));
  });

  test("gate 1 always has a gem near start height", () => {
    for (const seed of [1, 42, 999999]) {
      const first = new GateGenerator(seed).nextGate(1);
      expect(first.hasGem).toBe(true);
      expect(first.centerFrac).toBeGreaterThan(0.42);
      expect(first.centerFrac).toBeLessThan(0.46);
    }
  });

  test("centers stay inside the playable band", () => {
    for (const spec of generateGateSpecs(123, 200)) {
      expect(spec.centerFrac).toBeGreaterThanOrEqual(0.2);
      expect(spec.centerFrac).toBeLessThanOrEqual(0.8);
    }
  });
});

describe("collision and graze", () => {
  test("point-rect distance is zero inside", () => {
    expect(pointRectDistance(50, 50, 40, 40, 30, 30)).toBe(0);
    expect(pointRectDistance(10, 50, 40, 40, 30, 30)).toBe(30);
  });

  test("hitbox forgiveness absorbs 2px of overlap", () => {
    expect(isFatalClearance(-2)).toBe(false);
    expect(isFatalClearance(-2.01)).toBe(true);
  });

  test("too-fat px counts overlap inside the gap only", () => {
    const geo = { gapTop: 100, gapBottom: 200, centerY: 150, gapHeight: 100 };
    expect(tooFatPx(geo, 150, 60)).toBe(10);
    expect(tooFatPx(geo, 50, 60)).toBeNull();
  });

  test("graze bands: razor <=4px, close <=10px", () => {
    expect(grazeKind(4)).toBe("razor");
    expect(grazeKind(4.5)).toBe("close");
    expect(grazeKind(10)).toBe("close");
    expect(grazeKind(10.5)).toBe("none");
    expect(grazeKind(Infinity)).toBe("none");
    expect(grazePoints("razor")).toBe(15);
    expect(grazePoints("close")).toBe(5);
  });
});

describe("scoring", () => {
  test("streak multiplier steps at 3 and 6", () => {
    expect(streakGemMultiplier(0)).toBe(1);
    expect(streakGemMultiplier(2)).toBe(1);
    expect(streakGemMultiplier(3)).toBe(2);
    expect(streakGemMultiplier(6)).toBe(3);
  });

  test("gem points scale with tier and streak", () => {
    expect(gemPoints(1, 0)).toBe(10);
    expect(gemPoints(5, 6)).toBe(150);
  });
});
