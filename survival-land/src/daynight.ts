// Pure day/night rules for Cider Island (Bujji Dec 27 2026):
// survive 5 days AND 5 nights, monsters every night, then Clark's house.
export type Phase = "day" | "night";
export const DAY_SECONDS = 15; // daytime 0:15 (Bujji)
export const NIGHT_SECONDS = 25; // night 0:25 (Bujji)
export const TOTAL_DAYS = 5;

export interface ClockState { phase: Phase; secondsLeft: number }
export const dawnClock = (): ClockState => ({ phase: "day", secondsLeft: DAY_SECONDS });
export const nightClock = (): ClockState => ({ phase: "night", secondsLeft: NIGHT_SECONDS });

export function formatMinutes(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

// One second tick. Returns next clock + event when a phase ends.
export function tickClock(clock: ClockState, day: number):
  { clock: ClockState; event: "none" | "nightFalls" | "dawn" | "clark" } {
  if (clock.secondsLeft > 1) return { clock: { ...clock, secondsLeft: clock.secondsLeft - 1 }, event: "none" };
  if (clock.phase === "day") return { clock: nightClock(), event: "nightFalls" };
  return day >= TOTAL_DAYS
    ? { clock: dawnClock(), event: "clark" }
    : { clock: dawnClock(), event: "dawn" };
}

// Sleeping on the mat at night counts that night survived.
export function sleepEvent(day: number): "dawn" | "clark" {
  return day >= TOTAL_DAYS ? "clark" : "dawn";
}
