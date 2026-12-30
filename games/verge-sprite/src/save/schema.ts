import type { Mode, ModifierId } from "../core";

// Save schema. One versioned record under a verge-sprite: key, validated
// on every read. Unknown fields round-trip; bad values fall back
// to defaults instead of breaking the game.
//
// v2 migration: scoring changed to time plus stars, so v1 best
// scores are on an incomparable scale and reset to 0 (keeping
// them would leave an unbeatable number on screen forever).
// Unlocks, streak and mute carry over. New fields seenHint,
// seenModifiers and levelBest default empty.

export const SAVE_KEY = "verge-sprite:save";
export const SAVE_SCHEMA_VERSION = 2;

const MODIFIER_IDS: readonly ModifierId[] = [
  "sparks", "narrow", "slick", "tempo", "crumbling",
  "wind", "fork", "sliding", "portal", "lantern",
];

export interface SaveState {
  schemaVersion: number;
  best: Record<Mode, number>;
  levelBest: Record<string, number>;
  unlockedLevel: number;
  highestLevel: number;
  dailyStreak: number;
  dailyLastDate: string;
  gamesPlayed: number;
  muted: boolean;
  seenHint: boolean;
  seenModifiers: ModifierId[];
  [key: string]: unknown;
}

export function defaultSave(): SaveState {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    best: { levels: 0, endless: 0, daily: 0 },
    levelBest: {},
    unlockedLevel: 1,
    highestLevel: 1,
    dailyStreak: 0,
    dailyLastDate: "",
    gamesPlayed: 0,
    muted: false,
    seenHint: false,
    seenModifiers: [],
  };
}

function asNonNegativeInt(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

function validateLevelBest(raw: unknown): Record<string, number> {
  if (typeof raw !== "object" || raw === null) return {};
  const result: Record<string, number> = {};
  for (const [key, value] of Object.entries(
    raw as Record<string, unknown>)) {
    const level = Number(key);
    if (Number.isInteger(level) && level >= 1 && level <= 100) {
      result[String(level)] = asNonNegativeInt(value, 0);
    }
  }
  return result;
}

function validateSeenModifiers(raw: unknown): ModifierId[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<ModifierId>();
  for (const value of raw) {
    if (MODIFIER_IDS.includes(value as ModifierId)) {
      seen.add(value as ModifierId);
    }
  }
  return [...seen];
}

export function validateSave(raw: unknown): SaveState {
  const fallback = defaultSave();
  if (typeof raw !== "object" || raw === null) return fallback;
  const record = raw as Record<string, unknown>;
  const version = asNonNegativeInt(record.schemaVersion, 1);
  const bestRaw = (typeof record.best === "object" && record.best !== null)
    ? record.best as Record<string, unknown>
    : {};
  const best = version < SAVE_SCHEMA_VERSION
    ? { levels: 0, endless: 0, daily: 0 }
    : {
      levels: asNonNegativeInt(bestRaw.levels, 0),
      endless: asNonNegativeInt(bestRaw.endless, 0),
      daily: asNonNegativeInt(bestRaw.daily, 0),
    };
  return {
    ...record,
    schemaVersion: SAVE_SCHEMA_VERSION,
    best,
    levelBest: version < SAVE_SCHEMA_VERSION
      ? {}
      : validateLevelBest(record.levelBest),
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
    seenHint: record.seenHint === true,
    seenModifiers: validateSeenModifiers(record.seenModifiers),
  };
}
