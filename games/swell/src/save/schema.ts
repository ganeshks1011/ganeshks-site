// Save schema and central validation. The storage keys and
// formats are the original single-file game's, preserved
// exactly: plain integer strings (and one YYYY-MM-DD date)
// under swell.* keys. Never rename without a migration.
export const SAVE_KEYS = {
  bestScore: "swell.bestScore",
  bestStreak: "swell.bestStreak",
  bestGate: "swell.bestGate",
  closestGraze: "swell.closestGraze",
  runs: "swell.runs",
  lastPlayedDate: "swell.lastPlayedDate",
  dayStreak: "swell.dayStreak",
} as const;

export interface SaveState {
  bestScore: number;
  bestStreak: number;
  bestGate: number;
  closestGraze: number | null; // null when never grazed
  runs: number;
  lastPlayedDate: string | null;
  dayStreak: number;
}

export function parseSaveInt(raw: string | null, fallback: number): number {
  const parsed = raw === null ? NaN : parseInt(raw, 10);
  return isNaN(parsed) ? fallback : parsed;
}

export function dateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function offsetDateString(now: Date, offsetDays: number): string {
  const date = new Date(now);
  date.setDate(date.getDate() + offsetDays);
  return dateString(date);
}

// Day streak after playing on `today`: same day keeps it,
// yesterday extends it, anything else restarts at 1.
export function nextDayStreak(
  lastPlayedDate: string | null,
  dayStreak: number,
  today: string,
  yesterday: string,
): number {
  if (lastPlayedDate === today) return dayStreak;
  return lastPlayedDate === yesterday ? dayStreak + 1 : 1;
}
