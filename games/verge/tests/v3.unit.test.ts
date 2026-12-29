import { describe, expect, test } from "bun:test";
import {
  contrastRatio,
  paletteForLevel,
} from "../src/config";
import {
  createSpring,
  kickSpring,
  leanTargetForHeading,
  stepSpring,
  wheelAngleDelta,
  isSkidTurn,
  SKID_SPEED_TILES_PER_SECOND,
} from "../src/systems";

describe("rider springs", () => {
  test("spring settles on its target", () => {
    let spring = createSpring(0);
    for (let i = 0; i < 240; i += 1) {
      spring = stepSpring(spring, 1, 90, 12, 1 / 60);
    }
    expect(spring.value).toBeCloseTo(1, 3);
    expect(Math.abs(spring.velocity)).toBeLessThan(0.01);
  });

  test("underdamped spring overshoots, then settles", () => {
    let spring = kickSpring(createSpring(0), 6);
    let peak = 0;
    for (let i = 0; i < 240; i += 1) {
      spring = stepSpring(spring, 0, 90, 7, 1 / 60);
      peak = Math.max(peak, spring.value);
    }
    expect(peak).toBeGreaterThan(0.3);
    expect(Math.abs(spring.value)).toBeLessThan(0.01);
  });

  test("spring is stable at a slow frame rate", () => {
    let spring = createSpring(0);
    for (let i = 0; i < 60; i += 1) {
      spring = stepSpring(spring, 1, 160, 14, 1 / 20);
    }
    expect(Number.isFinite(spring.value)).toBe(true);
    expect(spring.value).toBeCloseTo(1, 2);
  });
});

describe("wheel rotation direction", () => {
  test("heading u rolls clockwise on screen", () => {
    expect(wheelAngleDelta("u", 0.2, 0.1)).toBeCloseTo(2, 6);
  });

  test("heading v rolls counter-clockwise on screen", () => {
    expect(wheelAngleDelta("v", 0.2, 0.1)).toBeCloseTo(-2, 6);
  });

  test("lean banks into the new heading", () => {
    expect(leanTargetForHeading("u")).toBeGreaterThan(0);
    expect(leanTargetForHeading("v")).toBeLessThan(0);
  });
});

describe("v3 palettes", () => {
  test("contrast holds at every level, top of sky included", () => {
    for (let level = 1; level <= 100; level += 1) {
      const palette = paletteForLevel(level);
      expect(contrastRatio(palette.ink, palette.paper))
        .toBeGreaterThan(4.5);
      expect(contrastRatio(palette.ink, palette.paperFar))
        .toBeGreaterThan(3.5);
      expect(contrastRatio(palette.ball, palette.ribbonTop))
        .toBeGreaterThan(3);
      expect(contrastRatio(palette.edgeLine, palette.ribbonTop))
        .toBeGreaterThan(3);
    }
  });

  test("decades have distinct sky colours", () => {
    const skies = new Set<string>();
    for (let decade = 0; decade < 10; decade += 1) {
      skies.add(paletteForLevel(decade * 10 + 1).paperFar);
    }
    expect(skies.size).toBe(10);
  });
});

describe("skid threshold", () => {
  test("slow turn below threshold, skid at and above", () => {
    expect(isSkidTurn(SKID_SPEED_TILES_PER_SECOND - 0.01)).toBe(false);
    expect(isSkidTurn(SKID_SPEED_TILES_PER_SECOND)).toBe(true);
    expect(isSkidTurn(2.6)).toBe(false);
    expect(isSkidTurn(4.2)).toBe(true);
  });
});
