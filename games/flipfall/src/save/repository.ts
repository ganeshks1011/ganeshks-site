import { SAVE_KEYS, parseSave } from "./schema";
import type { SaveState } from "./schema";

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export class SaveError extends Error {
  constructor(key: string, cause: unknown) {
    super(`Could not save ${key}. Your progress may not persist.`);
    this.name = "SaveError";
    this.cause = cause;
  }
}

// One repository owns persistence; the storage adapter is injected
// (localStorage in the game, memory in tests).
export class SaveRepository {
  private state: SaveState;

  constructor(private readonly storage: StorageAdapter) {
    this.state = parseSave({
      best: this.read(SAVE_KEYS.best),
      games: this.read(SAVE_KEYS.games),
      muted: this.read(SAVE_KEYS.muted),
    });
  }

  get snapshot(): Readonly<SaveState> {
    return this.state;
  }

  recordRunStart(): number {
    this.state = { ...this.state, games: this.state.games + 1 };
    this.write(SAVE_KEYS.games, this.state.games);
    return this.state.games;
  }

  // Returns true when the score beat the stored best.
  recordScore(score: number): boolean {
    if (score <= this.state.best) return false;
    this.state = { ...this.state, best: score };
    this.write(SAVE_KEYS.best, score);
    return true;
  }

  setMuted(muted: boolean): void {
    this.state = { ...this.state, muted };
    this.write(SAVE_KEYS.muted, muted);
  }

  private read(key: string): string | null {
    try {
      return this.storage.getItem(key);
    } catch (error) {
      console.warn(new SaveError(key, error).message);
      return null;
    }
  }

  private write(key: string, value: number | boolean): void {
    try {
      this.storage.setItem(key, JSON.stringify(value));
    } catch (error) {
      // Surfaced, not swallowed: private-mode storage can refuse.
      console.warn(new SaveError(key, error).message);
    }
  }
}

export function memoryStorage(initial: Record<string, string> = {}): StorageAdapter {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
  };
}
