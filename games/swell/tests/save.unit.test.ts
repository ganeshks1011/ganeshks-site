import { describe, expect, test } from "bun:test";
import { SaveRepository } from "../src/save";
import type { StorageAdapter } from "../src/save";

function memoryStorage(seed: Record<string, string> = {}): {
  adapter: StorageAdapter;
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(seed));
  return {
    data,
    adapter: {
      get: (key) => data.get(key) ?? null,
      set: (key, value) => void data.set(key, value),
    },
  };
}

describe("legacy save compatibility", () => {
  test("reads the original game's plain swell.* keys", () => {
    const { adapter } = memoryStorage({
      "swell.bestScore": "123",
      "swell.bestStreak": "9",
      "swell.bestGate": "21",
      "swell.closestGraze": "2",
      "swell.runs": "40",
      "swell.lastPlayedDate": "2026-12-27",
      "swell.dayStreak": "3",
    });
    const state = new SaveRepository(adapter).load();
    expect(state.bestScore).toBe(123);
    expect(state.closestGraze).toBe(2);
    expect(state.dayStreak).toBe(3);
  });

  test("empty storage loads defaults, graze is null", () => {
    const state = new SaveRepository(memoryStorage().adapter).load();
    expect(state.bestScore).toBe(0);
    expect(state.closestGraze).toBeNull();
  });

  test("persistResults writes the same keys and formats", () => {
    const { adapter, data } = memoryStorage({ "swell.bestScore": "50" });
    const result = new SaveRepository(adapter).persistResults({
      score: 80,
      bestStreakRun: 7,
      deathGate: 12,
      closestGrazeRun: 1,
    });
    expect(result.isNewBest).toBe(true);
    expect(data.get("swell.bestScore")).toBe("80");
    expect(data.get("swell.bestStreak")).toBe("7");
    expect(data.get("swell.bestGate")).toBe("12");
    expect(data.get("swell.closestGraze")).toBe("1");
  });

  test("a worse run never lowers stored bests", () => {
    const { adapter, data } = memoryStorage({
      "swell.bestScore": "50",
      "swell.closestGraze": "1",
    });
    const result = new SaveRepository(adapter).persistResults({
      score: 10,
      bestStreakRun: 1,
      deathGate: 3,
      closestGrazeRun: 9,
    });
    expect(result.isNewBest).toBe(false);
    expect(data.get("swell.bestScore")).toBe("50");
    expect(data.get("swell.closestGraze")).toBe("1");
  });

  test("recordRunStart counts runs and extends the day streak", () => {
    const { adapter, data } = memoryStorage({
      "swell.runs": "4",
      "swell.lastPlayedDate": "2026-12-27",
      "swell.dayStreak": "3",
    });
    const state = new SaveRepository(adapter).recordRunStart(
      new Date(2026, 11, 28),
    );
    expect(state.runs).toBe(5);
    expect(state.dayStreak).toBe(4);
    expect(data.get("swell.lastPlayedDate")).toBe("2026-12-28");
  });

  test("recordRunStart same day keeps the streak", () => {
    const { adapter } = memoryStorage({
      "swell.lastPlayedDate": "2026-12-28",
      "swell.dayStreak": "3",
    });
    const state = new SaveRepository(adapter).recordRunStart(
      new Date(2026, 11, 28),
    );
    expect(state.dayStreak).toBe(3);
  });

  test("a missed day restarts the streak at 1", () => {
    const { adapter } = memoryStorage({
      "swell.lastPlayedDate": "2026-12-20",
      "swell.dayStreak": "9",
    });
    const state = new SaveRepository(adapter).recordRunStart(
      new Date(2026, 11, 28),
    );
    expect(state.dayStreak).toBe(1);
  });
});
