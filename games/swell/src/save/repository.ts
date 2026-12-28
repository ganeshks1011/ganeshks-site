import {
  SAVE_KEYS,
  nextDayStreak,
  offsetDateString,
  parseSaveInt,
} from "./schema";
import type { SaveState } from "./schema";

export interface StorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

// localStorage adapter. Private mode or blocked storage must
// never break play: reads fall back, writes are dropped.
export function localStorageAdapter(): StorageAdapter {
  return {
    get(key) {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // Play on without persistence.
      }
    },
  };
}

export interface RunResults {
  score: number;
  bestStreakRun: number;
  deathGate: number;
  closestGrazeRun: number | null;
}

// One repository owns persistence, storage adapter injected.
export class SaveRepository {
  constructor(private readonly storage: StorageAdapter) {}

  load(): SaveState {
    const closest = parseSaveInt(this.storage.get(SAVE_KEYS.closestGraze), -1);
    return {
      bestScore: parseSaveInt(this.storage.get(SAVE_KEYS.bestScore), 0),
      bestStreak: parseSaveInt(this.storage.get(SAVE_KEYS.bestStreak), 0),
      bestGate: parseSaveInt(this.storage.get(SAVE_KEYS.bestGate), 0),
      closestGraze: closest < 0 ? null : closest,
      runs: parseSaveInt(this.storage.get(SAVE_KEYS.runs), 0),
      lastPlayedDate: this.storage.get(SAVE_KEYS.lastPlayedDate),
      dayStreak: parseSaveInt(this.storage.get(SAVE_KEYS.dayStreak), 0),
    };
  }

  // Called when a run starts: run count + day streak.
  recordRunStart(now: Date): SaveState {
    const state = this.load();
    const today = offsetDateString(now, 0);
    const yesterday = offsetDateString(now, -1);
    const dayStreak = nextDayStreak(
      state.lastPlayedDate,
      state.dayStreak,
      today,
      yesterday,
    );
    this.storage.set(SAVE_KEYS.runs, String(state.runs + 1));
    if (state.lastPlayedDate !== today) {
      this.storage.set(SAVE_KEYS.dayStreak, String(dayStreak));
      this.storage.set(SAVE_KEYS.lastPlayedDate, today);
    }
    return this.load();
  }

  // Called on death. Returns whether the score is a new best.
  persistResults(results: RunResults): { isNewBest: boolean; state: SaveState } {
    const state = this.load();
    const isNewBest = results.score > state.bestScore;
    this.storage.set(
      SAVE_KEYS.bestScore,
      String(Math.max(state.bestScore, results.score)),
    );
    this.storage.set(
      SAVE_KEYS.bestStreak,
      String(Math.max(state.bestStreak, results.bestStreakRun)),
    );
    this.storage.set(
      SAVE_KEYS.bestGate,
      String(Math.max(state.bestGate, results.deathGate)),
    );
    if (results.closestGrazeRun !== null) {
      if (
        state.closestGraze === null ||
        results.closestGrazeRun < state.closestGraze
      ) {
        this.storage.set(
          SAVE_KEYS.closestGraze,
          String(results.closestGrazeRun),
        );
      }
    }
    return { isNewBest, state: this.load() };
  }
}
