import type { Mode, ModifierId } from "../core";
import {
  SAVE_KEY,
  defaultSave,
  validateSave,
  type SaveState,
} from "./schema";

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export class SaveRepository {
  private state: SaveState;

  constructor(private storage: StorageAdapter) {
    this.state = this.read();
  }

  private read(): SaveState {
    try {
      const raw = this.storage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      return validateSave(JSON.parse(raw) as unknown);
    } catch (error) {
      console.error("VERGE Sprite save read failed, using defaults", error);
      return defaultSave();
    }
  }

  private persist(): void {
    try {
      this.storage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (error) {
      console.error("VERGE Sprite save write failed", error);
    }
  }

  get snapshot(): SaveState {
    return this.state;
  }

  recordGameStarted(): void {
    this.state = {
      ...this.state,
      gamesPlayed: this.state.gamesPlayed + 1,
    };
    this.persist();
  }

  recordResult(
    mode: Mode,
    score: number,
    levelReached: number,
    finishedLevel: number | null,
  ): { newBest: boolean; unlocked: number | null } {
    const previousBest = this.state.best[mode];
    const newBest = score > previousBest;
    let unlocked: number | null = null;
    let unlockedLevel = this.state.unlockedLevel;
    if (finishedLevel !== null && finishedLevel >= unlockedLevel
      && finishedLevel < 100) {
      unlockedLevel = finishedLevel + 1;
      unlocked = unlockedLevel;
    }
    const levelBest = { ...this.state.levelBest };
    if (mode === "levels" && finishedLevel !== null) {
      const key = String(finishedLevel);
      levelBest[key] = Math.max(levelBest[key] ?? 0, score);
    } else if (mode === "levels") {
      const key = String(levelReached);
      levelBest[key] = Math.max(levelBest[key] ?? 0, score);
    }
    this.state = {
      ...this.state,
      levelBest,
      best: {
        ...this.state.best,
        [mode]: Math.max(previousBest, score),
      },
      unlockedLevel,
      highestLevel: Math.max(this.state.highestLevel, levelReached),
    };
    this.persist();
    return { newBest, unlocked };
  }

  recordDailyPlayed(today: string, yesterday: string): number {
    if (this.state.dailyLastDate === today) {
      return this.state.dailyStreak;
    }
    const streak = this.state.dailyLastDate === yesterday
      ? this.state.dailyStreak + 1
      : 1;
    this.state = {
      ...this.state,
      dailyStreak: streak,
      dailyLastDate: today,
    };
    this.persist();
    return streak;
  }

  markHintSeen(): void {
    if (this.state.seenHint) return;
    this.state = { ...this.state, seenHint: true };
    this.persist();
  }

  markModifierSeen(id: ModifierId): void {
    if (this.state.seenModifiers.includes(id)) return;
    this.state = {
      ...this.state,
      seenModifiers: [...this.state.seenModifiers, id],
    };
    this.persist();
  }

  setMuted(muted: boolean): void {
    this.state = { ...this.state, muted };
    this.persist();
  }
}
