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

  test("state persists through storage", () => {
    const storage = memoryStorage();
    const first = new SaveRepository(storage);
    first.recordGameStarted();
    first.setMuted(true);
    const second = new SaveRepository(storage);
    expect(second.snapshot.gamesPlayed).toBe(1);
    expect(second.snapshot.muted).toBe(true);
  });
});
