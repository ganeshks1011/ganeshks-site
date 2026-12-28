import { MILESTONES, TUNING } from "../config";

// Bonus streak: orbs and close calls build it, and it expires if
// no bonus lands in time. (The original streak only ever
// incremented, so "STREAK x14" meant nothing by late run.)
export interface StreakState {
  count: number;
  secondsLeft: number;
}

export function emptyStreak(): StreakState {
  return { count: 0, secondsLeft: 0 };
}

export function applyBonus(streak: StreakState): StreakState {
  return {
    count: streak.count + 1,
    secondsLeft: TUNING.streakWindowSeconds,
  };
}

export interface StreakTick {
  streak: StreakState;
  expired: boolean;
}

export function tickStreak(streak: StreakState, dt: number): StreakTick {
  if (streak.count === 0) return { streak, expired: false };
  const secondsLeft = streak.secondsLeft - dt;
  if (secondsLeft <= 0) return { streak: emptyStreak(), expired: true };
  return { streak: { count: streak.count, secondsLeft }, expired: false };
}

export function streakFraction(streak: StreakState): number {
  if (streak.count === 0) return 0;
  return Math.max(0, streak.secondsLeft / TUNING.streakWindowSeconds);
}

export function paletteIndexForScore(score: number): number {
  return Math.floor(score / TUNING.paletteEvery);
}

export function milestoneForScore(score: number): string | null {
  return MILESTONES[score] ?? null;
}
