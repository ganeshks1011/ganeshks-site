import { describe, expect, test } from "bun:test";
import {
  SaveRepository,
  validateSave,
  type StorageAdapter,
} from "../src/save";

function memoryStorage(): StorageAdapter & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("save validation", () => {
  test("garbage falls back to defaults", () => {
    const save = validateSave("nonsense");
    expect(save.unlockedLevel).toBe(1);
    expect(save.best.levels).toBe(0);
  });

  test("out of range values are clamped, unknown fields round-trip", () => {
    const save = validateSave({
      schemaVersion: 2,
      unlockedLevel: 500,
      best: { levels: -4, endless: 90 },
      futureField: "keep me",
    });
    expect(save.unlockedLevel).toBe(100);
    expect(save.best.levels).toBe(0);
    expect(save.best.endless).toBe(90);
    expect(save.futureField).toBe("keep me");
  });
});

describe("save repository", () => {
  test("finishing a level unlocks the next and records best", () => {
    const repo = new SaveRepository(memoryStorage());
    const outcome = repo.recordResult("levels", 412, 1, 1);
    expect(outcome.newBest).toBe(true);
    expect(outcome.unlocked).toBe(2);
    expect(repo.snapshot.unlockedLevel).toBe(2);
    expect(repo.snapshot.best.levels).toBe(412);
  });

  test("a worse score does not lower the best", () => {
    const repo = new SaveRepository(memoryStorage());
    repo.recordResult("endless", 500, 12, null);
    const outcome = repo.recordResult("endless", 120, 4, null);
    expect(outcome.newBest).toBe(false);
    expect(repo.snapshot.best.endless).toBe(500);
    expect(repo.snapshot.highestLevel).toBe(12);
  });

  test("daily streak increments on consecutive days only", () => {
    const repo = new SaveRepository(memoryStorage());
    expect(repo.recordDailyPlayed("2026-12-28", "2026-12-27")).toBe(1);
    expect(repo.recordDailyPlayed("2026-12-28", "2026-12-27")).toBe(1);
    expect(repo.recordDailyPlayed("2026-12-29", "2026-12-28")).toBe(2);
    expect(repo.recordDailyPlayed("2027-01-05", "2027-01-04")).toBe(1);
  });

  test("v1 save migrates: bests reset for the new score scale", () => {
    const save = validateSave({
      schemaVersion: 1,
      best: { levels: 412, endless: 900, daily: 300 },
      unlockedLevel: 37,
      highestLevel: 37,
      muted: true,
      gamesPlayed: 50,
    });
    expect(save.schemaVersion).toBe(2);
    expect(save.best).toEqual({ levels: 0, endless: 0, daily: 0 });
    expect(save.levelBest).toEqual({});
    expect(save.unlockedLevel).toBe(37);
    expect(save.muted).toBe(true);
    expect(save.seenHint).toBe(false);
    expect(save.seenModifiers).toEqual([]);
  });

  test("seen state validates and drops unknown modifiers", () => {
    const save = validateSave({
      schemaVersion: 2,
      seenHint: true,
      seenModifiers: ["narrow", "bogus", "narrow", "portal"],
      levelBest: { "37": 44, "0": 9, "101": 9, x: 3 },
    });
    expect(save.seenHint).toBe(true);
    expect(save.seenModifiers).toEqual(["narrow", "portal"]);
    expect(save.levelBest).toEqual({ "37": 44 });
  });

  test("state persists through storage", () => {
    const storage = memoryStorage();
    const first = new SaveRepository(storage);
    first.recordGameStarted();
    first.setMuted(true);
    first.markHintSeen();
    first.markModifierSeen("narrow");
    first.markModifierSeen("narrow");
    const second = new SaveRepository(storage);
    expect(second.snapshot.gamesPlayed).toBe(1);
    expect(second.snapshot.muted).toBe(true);
    expect(second.snapshot.seenHint).toBe(true);
    expect(second.snapshot.seenModifiers).toEqual(["narrow"]);
  });
});
