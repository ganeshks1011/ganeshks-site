import { describe, expect, test } from "bun:test";
import { createRng, hashSeed } from "../src/core";
import {
  applyTurnToCombo,
  cornerOffset,
  createCombo,
  createTrack,
  difficultyAt,
  earlyLateLabel,
  isHardModifier,
  shortestTurnIntervalMs,
  supportAt,
  supportZones,
  turnTier,
  turnsForLevel,
} from "../src/systems";
import { GameController } from "../src/game";
import { segmentEnd } from "../src/systems";

describe("rng", () => {
  test("same seed gives the same sequence", () => {
    const a = createRng("ridge-1");
    const b = createRng("ridge-1");
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  test("different seeds hash differently", () => {
    expect(hashSeed("a")).not.toBe(hashSeed("b"));
  });
});

describe("levels", () => {
  test("speed and width hit the council endpoints", () => {
    expect(difficultyAt(1).speedTilesPerSecond).toBeCloseTo(2.6);
    expect(difficultyAt(100).speedTilesPerSecond).toBeCloseTo(5.4);
    expect(difficultyAt(1).widthTiles).toBeCloseTo(1.15);
    expect(difficultyAt(100).widthTiles).toBeCloseTo(0.82);
  });

  test("difficulty rises monotonically", () => {
    let previous = difficultyAt(1);
    for (let level = 2; level <= 100; level += 1) {
      const current = difficultyAt(level);
      expect(current.speedTilesPerSecond)
        .toBeGreaterThanOrEqual(previous.speedTilesPerSecond);
      expect(current.widthTiles).toBeLessThanOrEqual(previous.widthTiles);
      previous = current;
    }
  });

  test("level 100 stays fair: shortest turn interval at least 370ms", () => {
    expect(shortestTurnIntervalMs(100)).toBeGreaterThanOrEqual(370);
  });

  test("turns per level go 17 to 60 and cap", () => {
    expect(turnsForLevel(1)).toBe(17);
    expect(turnsForLevel(88)).toBe(60);
    expect(turnsForLevel(100)).toBe(60);
  });
});

describe("track generation", () => {
  test("same seed builds the identical ridge", () => {
    const a = createTrack("levels", 37, "level-37").track;
    const b = createTrack("levels", 37, "level-37").track;
    const shape = (track: typeof a) => track.segments.map((segment) => [
      segment.length.toFixed(4),
      segment.modifier,
      segment.sparks.length,
    ]);
    expect(shape(a)).toEqual(shape(b));
  });

  test("finite level has a finish segment after the last turn", () => {
    const track = createTrack("levels", 1, "level-1").track;
    expect(track.totalTurns).toBe(17);
    expect(track.segments.length).toBe(18);
    expect(track.finishSegmentIndex).toBe(17);
  });

  test("first turn is 5 tiles from the ball", () => {
    const track = createTrack("levels", 1, "level-1").track;
    const first = track.segments[0]!;
    expect(cornerOffset(first, { u: 0, v: 0 })).toBeCloseTo(-5);
  });

  test("fairness rules hold across levels and seeds", () => {
    for (const level of [1, 8, 22, 40, 60, 85, 100]) {
      for (const seed of ["a", "b", "c", "d"]) {
        const track = createTrack("levels", level, seed).track;
        track.segments.forEach((segment, index) => {
          if (index < 3) expect(segment.modifier).toBeNull();
          const previous = track.segments[index - 1];
          if (previous && isHardModifier(previous.modifier)) {
            expect(isHardModifier(segment.modifier)).toBe(false);
            if (index < track.segments.length - 1) {
              expect(segment.length).toBeGreaterThanOrEqual(3);
            }
          }
          if (segment.modifier === "portal") {
            expect(track.segments[index + 2]?.portalExit).toBe(true);
          }
        });
      }
    }
  });

  test("modifiers only appear at or after their unlock level", () => {
    const unlocks: Record<string, number> = {
      sparks: 3, narrow: 8, slick: 15, tempo: 22, crumbling: 30,
      wind: 40, fork: 50, sliding: 60, portal: 72, lantern: 85,
    };
    for (const level of [5, 20, 45, 70, 90]) {
      const track = createTrack("levels", level, `seed-${level}`).track;
      for (const segment of track.segments) {
        if (segment.modifier) {
          expect(unlocks[segment.modifier]).toBeLessThanOrEqual(level);
        }
      }
    }
  });

  test("endless extends without changing earlier segments", () => {
    const created = createTrack("endless", 1, "forever");
    const before = created.track.segments[5]!.length;
    created.extend(30);
    expect(created.track.segments.length).toBeGreaterThan(40);
    expect(created.track.segments[5]!.length).toBe(before);
  });
});

describe("support physics", () => {
  test("centre of the ribbon is supported, far off it is not", () => {
    const track = createTrack("levels", 1, "level-1").track;
    expect(supportAt(track, { u: 0, v: 0 }, 0, 0).supported).toBe(true);
    expect(supportAt(track, { u: 0, v: 3 }, 0, 0).supported).toBe(false);
  });

  test("grace lets the centre overhang the edge a little", () => {
    const track = createTrack("levels", 1, "level-1").track;
    const half = track.segments[0]!.width / 2;
    expect(
      supportAt(track, { u: 0, v: half + 0.05 }, 0, 0).supported,
    ).toBe(true);
    expect(
      supportAt(track, { u: 0, v: half + 0.2 }, 0, 0).supported,
    ).toBe(false);
  });

  test("fork gap is unsupported, both branches are supported", () => {
    const track = createTrack("levels", 100, "fork-seed").track;
    const fork = track.segments.find((s) => s.modifier === "fork")
      ?? (() => {
        for (let i = 0; i < 40; i += 1) {
          const candidate = createTrack("levels", 100, `f${i}`).track;
          const found = candidate.segments.find(
            (s) => s.modifier === "fork");
          if (found) return found;
        }
        return null;
      })();
    expect(fork).not.toBeNull();
    const zones = supportZones(fork!, fork!.length / 2, 0);
    expect(zones.length).toBe(2);
    const side = Math.sign(fork!.variant || 1);
    const gapLane = side * 0.22;
    const inGap = zones.some(
      ([min, max]) => gapLane >= min && gapLane <= max);
    expect(inGap).toBe(false);
  });
});

describe("scoring", () => {
  test("turn tiers follow the windows", () => {
    expect(turnTier(0)).toBe("perfect");
    expect(turnTier(0.14)).toBe("perfect");
    expect(turnTier(0.2)).toBe("clean");
    expect(turnTier(-0.5)).toBe("edge");
  });

  test("combo rises with Perfects and resets after three misses", () => {
    let combo = createCombo();
    for (let i = 0; i < 14; i += 1) {
      combo = applyTurnToCombo(combo, "perfect");
    }
    expect(combo.multiplier).toBe(8);
    combo = applyTurnToCombo(combo, "clean");
    combo = applyTurnToCombo(combo, "edge");
    expect(combo.multiplier).toBe(8);
    combo = applyTurnToCombo(combo, "clean");
    expect(combo.multiplier).toBe(1);
  });

  test("early and late labels read in milliseconds", () => {
    expect(earlyLateLabel(0.19, 5)).toBe("38ms late");
    expect(earlyLateLabel(-0.305, 5)).toBe("Turned 61ms early");
  });
});

describe("controller", () => {
  test("tap starts, tap turns, running off the end falls", () => {
    const game = new GameController();
    game.loadRun({
      mode: "levels", level: 1, seed: "level-1",
      beatScore: null, fallTurn: null,
    });
    game.tap(0);
    expect(game.snapshot().phase).toBe("playing");
    // Roll to just before the first corner, then turn.
    for (let i = 0; i < 110; i += 1) game.update(1 / 60);
    const headingBefore = game.snapshot().heading;
    game.tap(2000);
    expect(game.snapshot().heading).not.toBe(headingBefore);
    expect(game.snapshot().turns).toBe(1);
    // Never turn again: the ball must fall with feedback.
    for (let i = 0; i < 600 && game.snapshot().phase === "playing";
      i += 1) {
      game.update(1 / 60);
    }
    expect(game.snapshot().phase).toBe("falling");
    expect(game.snapshot().result?.feedback.length).toBeGreaterThan(0);
  });

  test("safe clean play scores less than edge graze play", () => {
    // Safe bot turns early every time: Clean tiers, no combo, no
    // graze. Edge bot turns late once to take an edge lane, then
    // turns at the apex: Perfects, combo and graze points.
    const runBot = (firstTarget: number, laterTarget: number): number => {
      const game = new GameController();
      game.loadRun({
        mode: "endless", level: 1, seed: "bot-seed",
        beatScore: null, fallTurn: null,
      });
      game.start();
      let tapClock = 0;
      let turned = 0;
      for (let frame = 0; frame < 60 * 30; frame += 1) {
        const snapshot = game.snapshot();
        if (snapshot.phase !== "playing") break;
        const corner = segmentEnd(
          snapshot.track.segments[turned]!);
        const offset = snapshot.heading === "u"
          ? snapshot.ball.u - corner.u
          : snapshot.ball.v - corner.v;
        const target = turned === 0 ? firstTarget : laterTarget;
        if (offset >= target && snapshot.turns === turned) {
          tapClock += 200;
          game.tap(tapClock);
          turned += 1;
        }
        game.update(1 / 60);
      }
      return game.snapshot().score;
    };
    const safe = runBot(-0.25, -0.25);
    const edge = runBot(0.5, 0);
    expect(safe).toBeGreaterThan(0);
    expect(edge).toBeGreaterThan(safe);
  });
});
