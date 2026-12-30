import { describe, expect, test } from "bun:test";
import { GameController } from "../src/game/controller";
import {
  createTrack, difficultyAt, distanceThemeIndex,
  edgeGraceForLevel, isSkidTurn, scoreForRun,
} from "../src/systems";

describe("v23 council + Ganesh steers, v26 pace", () => {
  test("v26 ZigZag pace: turn about every second at L1", () => {
    const l1 = difficultyAt(1);
    const meanGap = ((l1.segmentMinTiles + l1.segmentMaxTiles) / 2)
      / l1.speedTilesPerSecond;
    expect(meanGap).toBeGreaterThan(0.9);
    expect(meanGap).toBeLessThan(1.35);
    expect(10 / meanGap).toBeGreaterThan(8);
    const l100 = difficultyAt(100);
    // vs2 softened ramp: longer L100 segments than v26.
    expect(l100.segmentMinTiles).toBeCloseTo(2.45);
  });
  test("L1 wider, grace generous then tapers", () => {
    expect(difficultyAt(1).widthTiles).toBeCloseTo(1.55);
    expect(edgeGraceForLevel(1)).toBeCloseTo(0.23);
    expect(edgeGraceForLevel(20)).toBeCloseTo(0.17);
    expect(edgeGraceForLevel(100)).toBeCloseTo(0.17);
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
    expect(isSkidTurn(3.8, "edge")).toBe(true);
    expect(isSkidTurn(3.8, "clean")).toBe(false);
    expect(isSkidTurn(3.8, "perfect")).toBe(false);
    expect(isSkidTurn(3.2, "edge")).toBe(false);
  });

  test("vs2 restart guard is the house ~700ms", async () => {
    const { RESTART_GUARD_MS } = await import(
      "../src/config/tuning");
    expect(RESTART_GUARD_MS).toBe(700);
  });

  test("complete result distance is the ridge, never 0m", () => {
    const game = new GameController();
    game.loadRun({
      mode: "levels", level: 1, seed: "level-1",
      beatScore: null, fallTurn: null,
    });
    game.start();
    game.devForceFinish();
    for (let i = 0; i < 120
      && game.snapshot().phase === "playing"; i += 1) {
      game.update(1 / 60);
    }
    const snapshot = game.snapshot();
    expect(snapshot.phase).toBe("complete");
    expect(snapshot.distanceMetres).toBeGreaterThan(50);
    expect(snapshot.result?.distanceMetres).toBeGreaterThan(50);
  });
  test("score economy: time points quantified", () => {
    // Ganesh rule kept: 1s = 1pt. A tempo-slow segment earns
    // more time points per metre; stars offset via corner 4.
    expect(scoreForRun(10, 0)).toBe(10);
    expect(scoreForRun(10, 4)).toBe(14);
  });
});

describe("v27 calm opening ramp", () => {
  test("opening segments longer than steady pace, then ramp ends", () => {
    const track = createTrack("endless", 1, "ramp-check").track;
    const lengths = track.segments.map((s) => s.length);
    // First turn 8 tiles in; segments 1-3 well above L1 max 4.6.
    expect(lengths[1]).toBeGreaterThan(6);
    expect(lengths[2]).toBeGreaterThan(5.5);
    expect(lengths[3]).toBeGreaterThan(4.6);
    // By segment 8 the ramp is over: back inside band range
    // (allowing the after-short/hard-modifier floors).
    expect(lengths[8]).toBeLessThan(5.6);
  });
});
