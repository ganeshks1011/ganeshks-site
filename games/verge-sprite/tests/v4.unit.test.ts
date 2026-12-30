import { describe, expect, test } from "bun:test";
import { GameController } from "../src/game";
import {
  perfectStreakBonus,
  scoreForRun,
  turnPoseOpacities,
} from "../src/systems";

// Round 04 (vs20261229-4): glyph occlusion, skid scale,
// cross-fade ghost, perfect/graze streak points. Pure-logic
// parts are unit-tested here; glyph/skid geometry is judged
// from round-04 evidence screenshots + glyph debug geometry.

describe("perfect/graze streak scoring", () => {
  test("perfect streak bonus milestones at x4", () => {
    expect(perfectStreakBonus(0)).toBe(0);
    expect(perfectStreakBonus(1)).toBe(1);
    expect(perfectStreakBonus(3)).toBe(1);
    expect(perfectStreakBonus(4)).toBe(2);
    expect(perfectStreakBonus(9)).toBe(2);
  });

  test("score includes bonus points", () => {
    expect(scoreForRun(10, 4, 3)).toBe(17);
    expect(scoreForRun(10, 4)).toBe(14);
  });

  test("consecutive perfects pay streak, edge turn resets", () => {
    const game = new GameController();
    game.start();
    game.update(0.2);
    const bonuses: number[] = [];
    game.on((event) => {
      if (event.type === "turn") bonuses.push(event.bonus);
    });
    game.devPlaceAtCorner(-0.02);
    game.tap();
    game.update(0.1);
    game.devPlaceAtCorner(-0.02);
    game.tap();
    game.update(0.1);
    expect(bonuses).toEqual([1, 1]);
    expect(game.snapshot().bonusPoints).toBe(2);
    expect(game.snapshot().perfectStreak).toBe(2);
    game.devPlaceAtCorner(0.45);
    game.tap();
    game.update(0.1);
    expect(game.snapshot().perfectStreak).toBe(0);
    expect(game.snapshot().bonusPoints).toBe(2);
  });

  test("sustained graze pays +1 per second, leaving resets", () => {
    const game = new GameController();
    game.start();
    game.devSetLane(0.72);
    const paid: number[] = [];
    game.on((event) => {
      if (event.type === "graze" && event.bonus > 0) {
        paid.push(event.streak);
      }
    });
    for (let i = 0; i < 90; i += 1) game.update(1 / 60);
    expect(game.snapshot().phase).toBe("playing");
    expect(paid.length).toBeGreaterThanOrEqual(1);
    expect(game.snapshot().bonusPoints).toBe(paid.length);
    game.devSetLane(0);
    for (let i = 0; i < 30; i += 1) game.update(1 / 60);
    const before = game.snapshot().bonusPoints;
    game.devSetLane(0.72);
    for (let i = 0; i < 30; i += 1) game.update(1 / 60);
    // Half a second of fresh graze pays nothing yet.
    expect(game.snapshot().bonusPoints).toBe(before);
  });
});

describe("turn cross-fade single silhouette", () => {
  test("ride gone by 9%, turn owns the middle", () => {
    expect(turnPoseOpacities(0)).toEqual({ ride: 1, turn: 0 });
    expect(turnPoseOpacities(0.09).ride).toBe(0);
    // Old ghost sample points: ride fully gone.
    expect(turnPoseOpacities(0.167).ride).toBe(0);
    expect(turnPoseOpacities(0.667).ride).toBe(0);
    expect(turnPoseOpacities(0.5)).toEqual({ ride: 0, turn: 1 });
    expect(turnPoseOpacities(1)).toEqual({ ride: 1, turn: 0 });
  });

  test("never both poses strong at once", () => {
    for (let t = 0; t <= 1.0001; t += 0.01) {
      const { ride, turn } = turnPoseOpacities(t);
      expect(Math.min(ride, turn)).toBeLessThanOrEqual(0.4);
    }
  });
});
