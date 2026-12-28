import { TUNING } from "../config";

// Streak multiplies gem value: streak 0-2 pays x1, 3-5 pays x2,
// 6+ pays x3.
export function streakGemMultiplier(streak: number): number {
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export function gemPoints(tier: number, streak: number): number {
  return TUNING.gemBasePoints * tier * streakGemMultiplier(streak);
}

export type GrazeKind = "none" | "close" | "razor";

export function grazeKind(clearance: number): GrazeKind {
  if (!isFinite(clearance) || clearance > TUNING.closePx) return "none";
  return clearance <= TUNING.razorPx ? "razor" : "close";
}

export function grazePoints(kind: GrazeKind): number {
  if (kind === "razor") return TUNING.razorPoints;
  if (kind === "close") return TUNING.closePoints;
  return 0;
}
