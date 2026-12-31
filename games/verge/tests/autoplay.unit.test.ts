import { describe, expect, test } from "bun:test";
import { AutoplayBot, createTrack } from "../src/systems";
import type { AutoplayView } from "../src/systems";
import { GameController } from "../src/game";

// Autoplay bot (r18): turns at the corner centreline every
// time, aims only for gems the centreline would miss, and
// survives long seeded runs through the real controller at
// the same 1/120s step the app uses.

function view(ballU: number, turns = 0): AutoplayView {
  const { track } = createTrack("endless", 1, "auto-test");
  return {
    heading: "u",
    ball: { u: ballU, v: 0 },
    segmentIndex: 0,
    track,
    speed: 3.1,
    turns,
  };
}

function playSeededRun(seed: string, targetMetres: number) {
  const game = new GameController();
  game.loadRun({
    mode: "endless", level: 1, seed,
    beatScore: null, fallTurn: null,
  });
  const bot = new AutoplayBot();
  game.start();
  const stepSeconds = 1 / 120;
  const maxSteps = 120 * 300;
  for (let step = 0; step < maxSteps; step += 1) {
    const snapshot = game.snapshot();
    if (snapshot.phase !== "playing"
      || snapshot.distanceMetres >= targetMetres) break;
    if (bot.shouldTap(snapshot)) game.tap();
    game.update(stepSeconds);
  }
  return game.snapshot();
}

describe("autoplay bot", () => {
  test("does not tap far from the first corner", () => {
    const bot = new AutoplayBot();
    expect(bot.shouldTap(view(0))).toBe(false);
  });

  test("taps at the corner centreline, not before", () => {
    const bot = new AutoplayBot();
    const first = view(0).track.segments[0]!;
    const cornerU = first.start.u + first.length;
    expect(bot.shouldTap(view(cornerU - 0.05))).toBe(false);
    expect(bot.shouldTap(view(cornerU))).toBe(true);
  });

  test("does not turn straight back after an early aim tap", () => {
    // Regression: after turning early for a star line, the
    // previous-previous segment end sits one lane behind and
    // must not read as a corner already reached.
    const game = new GameController();
    game.loadRun({
      mode: "endless", level: 1, seed: "r18-b",
      beatScore: null, fallTurn: null,
    });
    const bot = new AutoplayBot();
    game.start();
    let doubleTurns = 0;
    let lastTurnStep = -Infinity;
    for (let step = 0; step < 120 * 60; step += 1) {
      const snapshot = game.snapshot();
      if (snapshot.phase !== "playing") break;
      if (bot.shouldTap(snapshot)) {
        if (step - lastTurnStep < 30) doubleTurns += 1;
        lastTurnStep = step;
        game.tap();
      }
      game.update(1 / 120);
    }
    expect(doubleTurns).toBe(0);
  });

  test("survives a long seeded run, collecting gems", () => {
    // Measured r18: every seed tested was still playing at
    // the 600s cap (~2350m, level 100). 600m is far past
    // the old gaussian bot's best seeded death (601m on its
    // luckiest seed, 23m on its worst) and past level 50
    // modifiers: fork, sliding and portal included.
    const snapshot = playSeededRun("auto-1", 600);
    expect(snapshot.phase).toBe("playing");
    expect(snapshot.distanceMetres).toBeGreaterThanOrEqual(600);
    expect(snapshot.turns).toBeGreaterThanOrEqual(170);
    expect(snapshot.stars).toBeGreaterThanOrEqual(200);
  });

  test("survives the seed that killed the old bot at 23m", () => {
    const snapshot = playSeededRun("auto-3", 300);
    expect(snapshot.phase).toBe("playing");
    expect(snapshot.distanceMetres).toBeGreaterThanOrEqual(300);
  });

  test("completes level 100 without falling", () => {
    const game = new GameController();
    game.loadRun({
      mode: "levels", level: 100, seed: "level-100",
      beatScore: null, fallTurn: null,
    });
    const bot = new AutoplayBot();
    game.start();
    for (let step = 0; step < 120 * 180; step += 1) {
      const snapshot = game.snapshot();
      if (snapshot.phase !== "playing") break;
      if (bot.shouldTap(snapshot)) game.tap();
      game.update(1 / 120);
    }
    expect(game.snapshot().phase).toBe("complete");
  });
});
