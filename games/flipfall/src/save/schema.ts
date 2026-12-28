// Save schema. The localStorage keys and JSON format are the
// original game's: existing players keep their best. Never rename
// a key without a migration.
export interface SaveState {
  best: number;
  games: number;
  muted: boolean;
}

export const SAVE_KEYS = {
  best: "flipfall:best",
  games: "flipfall:games",
  muted: "flipfall:muted",
} as const;

export function defaultSave(): SaveState {
  return { best: 0, games: 0, muted: false };
}

// Every value entering the app passes through here. Corrupt or
// hand-edited storage falls back to defaults field by field.
export function parseCount(raw: string | null): number {
  if (raw === null) return 0;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "number" || !Number.isFinite(value)) return 0;
    return Math.max(0, Math.floor(value));
  } catch {
    return 0;
  }
}

export function parseMuted(raw: string | null): boolean {
  if (raw === null) return false;
  try {
    const value: unknown = JSON.parse(raw);
    return value === true;
  } catch {
    return false;
  }
}

export function parseSave(raw: {
  best: string | null;
  games: string | null;
  muted: string | null;
}): SaveState {
  return {
    best: parseCount(raw.best),
    games: parseCount(raw.games),
    muted: parseMuted(raw.muted),
  };
}
