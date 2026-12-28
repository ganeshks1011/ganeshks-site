import { describe, expect, test } from "bun:test";
import { TUNING } from "../src/config";
import { computeLayout, seededRng } from "../src/core";
import type { PlayerState } from "../src/core";
import {
  applyBonus,
  circleHitsRect,
  emptyStreak,
  flipPlayer,
  isCloseCall,
  milestoneForScore,
  paletteIndexForScore,
  planSpawn,
  scrollSpeed,
  stepPlayer,
  tickStreak,
} from "../src/systems";

const layout = computeLayout(390, 844);

function playerAt(y: number): PlayerState {
  return { y, vy: 0, gravity: 1, squash: 0, grounded: false, trail: [] };
}

describe("physics", () => {
  test("gravity accelerates the player toward the floor", () => {
    const player = playerAt(400);
    stepPlayer(player, 0.1, layout);
    expect(player.vy).toBeCloseTo(TUNING.gravity * 0.1);
  });

  test("flip reverses gravity with an impulse", () => {
    const player = playerAt(400);
    flipPlayer(player);
    expect(player.vy).toBe(-TUNING.flipImpulse);
  });

  test("player lands and grounds on the floor rail", () => {
    const player = playerAt(layout.floorY - layout.playerRadius - 1);
    player.vy = 900;
    const result = stepPlayer(player, 0.05, layout);
    expect(result.landed && player.grounded).toBe(true);
  });

  test("fall speed is capped at terminal velocity", () => {
    const player = playerAt(300);
    player.vy = 5000;
    stepPlayer(player, 0.01, layout);
    expect(player.vy).toBeLessThanOrEqual(TUNING.terminalVelocity);
  });

  test("scroll speed ramps and caps", () => {
    expect(scrollSpeed(10000)).toBe(TUNING.maxSpeed);
  });
});

describe("collision", () => {
  test("circle inside rect hits", () => {
    expect(circleHitsRect(50, 50, 10, 40, 40, 30, 30)).toBe(true);
  });

  test("circle far from rect misses", () => {
    expect(circleHitsRect(0, 0, 10, 40, 40, 30, 30)).toBe(false);
  });

  test("close call needs small positive clearance", () => {
    expect(isCloseCall(10, 1)).toBe(true);
  });

  test("negative clearance is not a close call", () => {
    expect(isCloseCall(-5, 1)).toBe(false);
  });
});

describe("spawning", () => {
  const base = {
    layout,
    score: 20,
    elapsedSeconds: 60,
    speed: TUNING.maxSpeed,
    previousSide: null,
    previousHeightRatio: 0,
  } as const;

  test("same seed produces the same plan", () => {
    const a = planSpawn(seededRng(42), base);
    const b = planSpawn(seededRng(42), base);
    expect(a.obstacle).toEqual(b.obstacle);
  });

  test("gap time never drops below the fairness floor", () => {
    for (let seed = 0; seed < 200; seed++) {
      const plan = planSpawn(seededRng(seed), base);
      const gapSeconds = plan.nextGapPx / base.speed;
      expect(gapSeconds).toBeGreaterThanOrEqual(
        TUNING.gapTimeMin * TUNING.gapJitterMin - 1e-9,
      );
    }
  });

  test("block height stays within tuning ratios", () => {
    for (let seed = 0; seed < 200; seed++) {
      const plan = planSpawn(seededRng(seed), base);
      expect(plan.heightRatio).toBeLessThanOrEqual(TUNING.maxBlockRatio);
    }
  });

  test("early blocks are gentler", () => {
    for (let seed = 0; seed < 200; seed++) {
      const plan = planSpawn(seededRng(seed), { ...base, score: 0 });
      expect(plan.heightRatio).toBeLessThanOrEqual(TUNING.earlyMaxBlockRatio);
    }
  });

  test("orbs never intersect their block", () => {
    for (let seed = 0; seed < 400; seed++) {
      const plan = planSpawn(seededRng(seed), base);
      const top = plan.obstacle.side === "floor"
        ? layout.floorY - plan.obstacle.height
        : layout.ceilY;
      for (const orb of plan.orbs) {
        const inside =
          orb.x > plan.obstacle.x - orb.radius &&
          orb.x < plan.obstacle.x + plan.obstacle.width + orb.radius &&
          orb.y > top - orb.radius &&
          orb.y < top + plan.obstacle.height + orb.radius;
        expect(inside).toBe(false);
      }
    }
  });

  test("orbs never clip the rails", () => {
    for (let seed = 0; seed < 400; seed++) {
      const plan = planSpawn(seededRng(seed), base);
      for (const orb of plan.orbs) {
        expect(orb.y - orb.radius).toBeGreaterThanOrEqual(layout.ceilY);
        expect(orb.y + orb.radius).toBeLessThanOrEqual(layout.floorY);
      }
    }
  });
});

describe("scoring", () => {
  test("bonus builds the streak and refreshes its window", () => {
    const streak = applyBonus(applyBonus(emptyStreak()));
    expect(streak.count).toBe(2);
  });

  test("streak expires without a bonus", () => {
    const streak = applyBonus(emptyStreak());
    const tick = tickStreak(streak, TUNING.streakWindowSeconds + 0.1);
    expect(tick.expired && tick.streak.count === 0).toBe(true);
  });

  test("palette shifts every ten points", () => {
    expect(paletteIndexForScore(25)).toBe(2);
  });

  test("milestones fire on their scores only", () => {
    expect(milestoneForScore(11)).toBeNull();
  });
});

describe("layout", () => {
  test("desktop playfield is a capped centered column", () => {
    const desktop = computeLayout(1440, 900);
    expect(desktop.playWidth).toBe(640);
  });

  test("mobile playfield is full width", () => {
    expect(layout.playWidth).toBe(390);
  });

  test("rails leave room for the HUD above the ceiling", () => {
    expect(layout.ceilY).toBeGreaterThan(130);
  });
});
