import { describe, expect, test } from "bun:test";
import { GameController } from "../src/game/controller";
import {
  difficultyAt, distanceThemeIndex, edgeGraceForLevel,
  isSkidTurn, scoreForRun,
} from "../src/systems";

describe("v23 council + Ganesh steers", () => {
  test("roads even longer than v6 bands", () => {
    expect(difficultyAt(1).segmentMinTiles).toBeGreaterThan(7);
    expect(difficultyAt(1).segmentMaxTiles).toBeGreaterThan(13);
    expect(difficultyAt(100).segmentMinTiles).toBeGreaterThan(3.5);
  });
  test("L1 wider, grace generous then tapers", () => {
    expect(difficultyAt(1).widthTiles).toBeCloseTo(1.36);
    expect(edgeGraceForLevel(1)).toBeCloseTo(0.10);
    expect(edgeGraceForLevel(20)).toBeCloseTo(0.07);
    expect(edgeGraceForLevel(100)).toBeCloseTo(0.07);
  });
  test("distance theme blue at 50m, cycles", () => {
    expect(distanceThemeIndex(0)).toBe(0);
    expect(distanceThemeIndex(49.9)).toBe(0);
    expect(distanceThemeIndex(50)).toBe(1);
    expect(distanceThemeIndex(100)).toBe(2);
    expect(distanceThemeIndex(250)).toBe(0);
  });
  test("distance accumulates and milestone fires at 50m", () => {
    const game = new GameController();
    const milestones: number[] = [];
    game.on((e) => {
      if (e.type === "distanceMilestone") milestones.push(e.metres);
    });
    game.loadRun({ mode: "endless", level: 1, seed: "dist",
      beatScore: null, fallTurn: null });
    game.devSetDistanceMetres(49.9);
    game.start();
    for (let i = 0; i < 60; i += 1) game.update(1 / 60);
    expect(game.snapshot().distanceMetres).toBeGreaterThan(50);
    expect(milestones).toEqual([50]);
  });
  test("skid only edge tier at speed", () => {
    expect(isSkidTurn(3.6, "edge")).toBe(true);
    expect(isSkidTurn(3.6, "clean")).toBe(false);
    expect(isSkidTurn(3.6, "perfect")).toBe(false);
    expect(isSkidTurn(2.8, "edge")).toBe(false);
  });
  test("score economy: time points quantified", () => {
    // Ganesh rule kept: 1s = 1pt. A tempo-slow segment earns
    // more time points per metre; stars offset via corner 4.
    expect(scoreForRun(10, 0)).toBe(10);
    expect(scoreForRun(10, 4)).toBe(14);
  });
});
