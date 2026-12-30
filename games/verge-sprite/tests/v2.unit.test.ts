import { describe, expect, test } from "bun:test";
import {
  BIOME_NAMES,
  contrastRatio,
  paletteForLevel,
} from "../src/config";
import { GameController } from "../src/game";
import {
  SEAM_MAX_POINTS,
  TapBuffer,
  advanceRoll,
  appendPathPoint,
  createTrack,
  identityRoll,
  projectSurfacePoint,
  rollRateFactor,
  rotateVector,
  startEaseFactor,
  supportZones,
  surgeDistanceIntegral,
  surgeFactor,
} from "../src/systems";

describe("palettes", () => {
  test("ten named biomes", () => {
    expect(BIOME_NAMES.length).toBe(10);
  });

  test("palette interpolates within a decade, no snap at 41", () => {
    const at40 = paletteForLevel(40);
    const at41 = paletteForLevel(41);
    const at37 = paletteForLevel(37);
    expect(at37.paperFar).not.toBe(paletteForLevel(31).paperFar);
    // Adjacent levels across the decade boundary are close.
    const channel = (hex: string) => parseInt(hex.slice(1, 3), 16);
    expect(Math.abs(channel(at40.paper) - channel(at41.paper)))
      .toBeLessThan(24);
  });

  test("contrast stays readable at every level", () => {
    for (let level = 1; level <= 100; level += 1) {
      const palette = paletteForLevel(level);
      expect(contrastRatio(palette.ink, palette.paper))
        .toBeGreaterThan(4.5);
      expect(contrastRatio(palette.ball, palette.ribbonTop))
        .toBeGreaterThan(3);
      expect(contrastRatio(palette.edgeLine, palette.ribbonTop))
        .toBeGreaterThan(3);
    }
  });
});

describe("rolling crust", () => {
  test("quarter roll moves the top spot toward travel", () => {
    const radius = 0.2;
    const rolled = advanceRoll(
      identityRoll(), { u: radius * Math.PI / 2, v: 0 }, radius, 3);
    const top = rotateVector(rolled, [0, 0, 1]);
    expect(top[0]).toBeCloseTo(1, 5);
    expect(top[2]).toBeCloseTo(0, 5);
  });

  test("full circumference returns the surface to start", () => {
    const radius = 0.2;
    const rolled = advanceRoll(
      identityRoll(), { u: 0, v: radius * Math.PI * 2 }, radius, 3);
    const spot = rotateVector(rolled, [0.3, 0.4, 0.86]);
    expect(spot[0]).toBeCloseTo(0.3, 4);
    expect(spot[1]).toBeCloseTo(0.4, 4);
  });

  test("rate eases above 4 tiles per second only", () => {
    expect(rollRateFactor(2.6)).toBe(1);
    expect(rollRateFactor(4)).toBe(1);
    expect(rollRateFactor(5.5)).toBeCloseTo(0.78);
  });

  test("projected spots stay inside the disc", () => {
    let roll = identityRoll();
    for (let i = 0; i < 40; i += 1) {
      roll = advanceRoll(roll, { u: 0.11, v: 0.07 }, 0.2, 3.4);
      const projected = projectSurfacePoint(roll, [0.62, 0.25, 0.74]);
      expect(Math.hypot(projected.x, projected.y))
        .toBeLessThanOrEqual(1.001);
    }
  });
});

describe("speed feel", () => {
  test("start ease keeps the first turn at or after 1.9s", () => {
    // Integrate level 1 speed with the ease over 5 tiles.
    let distance = 0;
    let time = 0;
    const dt = 0.001;
    while (distance < 5) {
      distance += 2.6 * startEaseFactor(time) * dt;
      time += dt;
    }
    expect(time).toBeGreaterThanOrEqual(1.9);
  });

  test("surge distance matches constant speed within 0.02 tile", () => {
    for (const tier of ["perfect", "edge"] as const) {
      expect(Math.abs(surgeDistanceIntegral(tier, 0.5)))
        .toBeLessThan(0.0001);
      let worst = 0;
      for (let t = 0; t <= 0.5; t += 0.01) {
        worst = Math.max(
          worst, Math.abs(surgeDistanceIntegral(tier, t) * 3.6));
      }
      expect(worst).toBeLessThan(0.02 * 3.6);
      expect(surgeFactor(tier, 0.6)).toBe(1);
    }
    expect(surgeFactor("clean", 0.1)).toBe(1);
  });
});

describe("tap buffer", () => {
  test("tap inside 20ms is a double and ignored", () => {
    const buffer = new TapBuffer();
    buffer.noteStart(0);
    expect(buffer.tap(1000)).toBe("turn");
    expect(buffer.tap(1015)).toBe("ignored");
    expect(buffer.poll(1200)).toBe(false);
  });

  test("tap at 30ms buffers and executes at lockout end", () => {
    const buffer = new TapBuffer();
    buffer.noteStart(0);
    expect(buffer.tap(1000)).toBe("turn");
    expect(buffer.tap(1030)).toBe("buffered");
    expect(buffer.poll(1044)).toBe(false);
    expect(buffer.poll(1045)).toBe(true);
    expect(buffer.poll(1055)).toBe(false);
  });

  test("controller executes a buffered tap after the lockout", () => {
    const game = new GameController();
    game.loadRun({
      mode: "levels", level: 1, seed: "level-1",
      beatScore: null, fallTurn: null,
    });
    game.start();
    for (let i = 0; i < 60; i += 1) game.update(1 / 60);
    game.tap();
    expect(game.snapshot().turns).toBe(1);
    for (let i = 0; i < 2; i += 1) game.update(1 / 60);
    game.tap();
    expect(game.snapshot().turns).toBe(1);
    for (let i = 0; i < 2; i += 1) game.update(1 / 60);
    expect(game.snapshot().turns).toBe(2);
  });
});

describe("coyote window", () => {
  function gamePastCorner(offset: number): GameController {
    const game = new GameController();
    game.loadRun({
      mode: "levels", level: 1, seed: "level-1",
      beatScore: null, fallTurn: null,
    });
    game.start();
    game.update(1 / 60);
    game.devPlaceAtCorner(offset);
    // One 240Hz step: a 60Hz step at vs3 grace would carry
    // the rescue case past grace + 0.04 before the tap.
    game.update(1 / 240);
    return game;
  }

  test("support lost starts the coyote tip, not instant death", () => {
    const game = gamePastCorner(1.05);
    game.update(1 / 240);
    expect(game.snapshot().phase).toBe("playing");
    expect(game.snapshot().coyoteProgress).toBeGreaterThan(0);
  });

  test("rescue tap inside grace plus 0.04 survives as Edge", () => {
    const game = gamePastCorner(1.06);
    game.tap();
    const snapshot = game.snapshot();
    expect(snapshot.phase).toBe("playing");
    expect(snapshot.heading).toBe("v");
    expect(snapshot.turns).toBe(1);
  });

  test("rescue tap too far past the edge still falls", () => {
    const game = gamePastCorner(1.2);
    game.tap();
    expect(game.snapshot().phase).toBe("falling");
  });

  test("no tap within the window falls", () => {
    const game = gamePastCorner(1.05);
    for (let i = 0; i < 12; i += 1) game.update(1 / 60);
    expect(game.snapshot().phase).toBe("falling");
  });
});

describe("seam path", () => {
  test("points are spaced and capped", () => {
    const path: Array<{ u: number; v: number }> = [];
    for (let i = 0; i < 2000; i += 1) {
      appendPathPoint(path, { u: i * 0.05, v: 0 });
    }
    expect(path.length).toBeLessThanOrEqual(SEAM_MAX_POINTS);
    const last = path[path.length - 1]!;
    expect(last.u).toBeGreaterThan(90);
  });
});

describe("stars", () => {
  test("every star sits on supported ribbon", () => {
    for (const level of [1, 10, 37, 50, 85, 100]) {
      for (const seed of ["a", "b", `level-${level}`]) {
        const track = createTrack("levels", level, seed).track;
        for (const segment of track.segments) {
          for (const star of segment.sparks) {
            const zones = supportZones(segment, star.along, 0);
            const inside = zones.some(
              ([min, max]) => star.lane >= min - 0.001
                && star.lane <= max + 0.001);
            expect(inside).toBe(true);
          }
        }
      }
    }
  });

  test("centre stars are worth 4, next corner gem-free", () => {
    let found = 0;
    for (let level = 1; level <= 100; level += 7) {
      const track = createTrack("levels", level, `level-${level}`).track;
      for (const segment of track.segments) {
        for (const star of segment.sparks) {
          if (star.corner) {
            found += 1;
            expect(star.value).toBe(4);
            expect(star.lane).toBe(0);
            // vs3: segment centre, never the judged corner.
            expect(star.along).toBeCloseTo(
              Math.min(segment.length * 0.55,
                segment.length - 1.0));
            expect(segment.length - star.along)
              .toBeGreaterThanOrEqual(0.99);
          } else {
            expect(star.value).toBe(1);
          }
        }
      }
    }
    expect(found).toBeGreaterThan(10);
  });

  test("collecting a star adds its points", () => {
    const game = new GameController();
    game.loadRun({
      mode: "endless", level: 1, seed: "star-seed",
      beatScore: null, fallTurn: null,
    });
    game.start();
    // Apex bot: ride the centreline, corner stars should collect.
    let turned = 0;
    for (let frame = 0; frame < 60 * 30; frame += 1) {
      const snapshot = game.snapshot();
      if (snapshot.phase !== "playing") break;
      const segment = snapshot.track.segments[turned]!;
      const endU = segment.start.u
        + (segment.heading === "u" ? segment.length : 0);
      const endV = segment.start.v
        + (segment.heading === "v" ? segment.length : 0);
      const offset = snapshot.heading === "u"
        ? snapshot.ball.u - endU
        : snapshot.ball.v - endV;
      if (offset >= 0 && snapshot.turns === turned) {
        game.tap();
        turned += 1;
      }
      game.update(1 / 60);
    }
    const snapshot = game.snapshot();
    expect(snapshot.starPoints).toBeGreaterThan(0);
    expect(snapshot.score).toBe(
      Math.floor(snapshot.elapsedSeconds) + snapshot.starPoints
        + snapshot.bonusPoints);
  });
});

import {
  MASCOT_LINES,
  mascotStateForLoss,
  mascotStateForScore,
  thresholdsForMode,
} from "../src/ui/mascot";

describe("mascot", () => {
  test("endless and daily keep literal 100/200 thresholds", () => {
    expect(thresholdsForMode("endless"))
      .toEqual({ motivate: 100, celebrate: 200 });
    expect(mascotStateForScore(99, "endless")).toBe("encourage");
    expect(mascotStateForScore(100, "endless")).toBe("motivate");
    expect(mascotStateForScore(200, "daily")).toBe("motivate");
    expect(mascotStateForScore(201, "daily")).toBe("celebrate");
  });

  test("levels use reachable thresholds, loss under them is sad", () => {
    expect(mascotStateForScore(35, "levels")).toBe("motivate");
    expect(mascotStateForScore(61, "levels")).toBe("celebrate");
    expect(mascotStateForLoss(12, "levels")).toBe("sad");
    expect(mascotStateForLoss(80, "endless")).toBe("sad");
    expect(mascotStateForLoss(150, "endless")).toBe("motivate");
  });

  test("lines are short, family-safe, no em dashes", () => {
    for (const lines of Object.values(MASCOT_LINES)) {
      expect(lines.length).toBeGreaterThanOrEqual(4);
      for (const line of lines) {
        expect(line.includes("—")).toBe(false);
        expect(line.split(/\s+/).length).toBeLessThanOrEqual(6);
      }
    }
  });
});
