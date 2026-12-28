import type { Mode } from "../core";

// Save schema. One versioned record under a verge: key, validated
// on every read. Unknown fields round-trip; bad values fall back
// to defaults instead of breaking the game.

export const SAVE_KEY = "verge:save";
export const SAVE_SCHEMA_VERSION = 1;

export interface SaveState {
  schemaVersion: number;
  best: Record<Mode, number>;
  unlockedLevel: number;
  highestLevel: number;
  dailyStreak: number;
  dailyLastDate: string;
  gamesPlayed: number;
  muted: boolean;
  [key: string]: unknown;
}

export function defaultSave(): SaveState {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    best: { levels: 0, endless: 0, daily: 0 },
    unlockedLevel: 1,
    highestLevel: 1,
    dailyStreak: 0,
    dailyLastDate: "",
    gamesPlayed: 0,
    muted: false,
  };
}

function asNonNegativeInt(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

export function validateSave(raw: unknown): SaveState {
  const fallback = defaultSave();
  if (typeof raw !== "object" || raw === null) return fallback;
  const record = raw as Record<string, unknown>;
  const bestRaw = (typeof record.best === "object" && record.best !== null)
    ? record.best as Record<string, unknown>
    : {};
  return {
    ...record,
    schemaVersion: SAVE_SCHEMA_VERSION,
    best: {
      levels: asNonNegativeInt(bestRaw.levels, 0),
      endless: asNonNegativeInt(bestRaw.endless, 0),
      daily: asNonNegativeInt(bestRaw.daily, 0),
    },
    unlockedLevel: Math.min(
      100, Math.max(1, asNonNegativeInt(record.unlockedLevel, 1))),
    highestLevel: Math.min(
      100, Math.max(1, asNonNegativeInt(record.highestLevel, 1))),
    dailyStreak: asNonNegativeInt(record.dailyStreak, 0),
    dailyLastDate: typeof record.dailyLastDate === "string"
      ? record.dailyLastDate
      : "",
    gamesPlayed: asNonNegativeInt(record.gamesPlayed, 0),
    muted: record.muted === true,
  };
}
