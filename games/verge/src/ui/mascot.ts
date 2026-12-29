import type { Mode } from "../core";

// Comic mascot logic, pure. Ganesh (council member, 11:55): a
// small bear dances and encourages top-right, turns sad with a
// funny mock-curse on an early loss, motivates at 100 points and
// congratulates past 200. Reconciled with less-info: the bubble
// speaks only on events and milestones, then fades. Thresholds
// are literal 100/200 in Endless and Daily, where time scoring
// reaches them; a finite level tops out near 40-80 points, so
// Levels uses 35/60 or the bear would never celebrate there.

export type MascotState =
  | "encourage"
  | "sad"
  | "motivate"
  | "celebrate";

export interface MascotThresholds {
  motivate: number;
  celebrate: number;
}

export function thresholdsForMode(mode: Mode): MascotThresholds {
  if (mode === "levels") return { motivate: 35, celebrate: 60 };
  return { motivate: 100, celebrate: 200 };
}

export function mascotStateForScore(
  score: number,
  mode: Mode,
): MascotState {
  const thresholds = thresholdsForMode(mode);
  if (score > thresholds.celebrate) return "celebrate";
  if (score >= thresholds.motivate) return "motivate";
  return "encourage";
}

export function mascotStateForLoss(
  score: number,
  mode: Mode,
): MascotState {
  const thresholds = thresholdsForMode(mode);
  if (score > thresholds.celebrate) return "celebrate";
  if (score >= thresholds.motivate) return "motivate";
  return "sad";
}

export const MASCOT_LINES: Record<MascotState, readonly string[]> = {
  encourage: [
    "Tap. Turn. Shine!",
    "Ridge believes in you.",
    "Steady thumb, brave heart.",
    "Stars fear your thumb.",
    "One more bend. Easy.",
    "I brought tiny pom-poms.",
  ],
  sad: [
    "Ouch. The ridge sends regards.",
    "Gravity wins this round.",
    "My dance budget is cancelled.",
    "That corner had one job.",
    "Curse you, polite gravity.",
    "Even my ears fell down.",
  ],
  motivate: [
    "Yes! Keep riding!",
    "The ridge is nervous now.",
    "Dancing faster. Obviously.",
    "That score has muscles!",
    "Stars are telling friends.",
    "Unstoppable-ish. Keep going!",
  ],
  celebrate: [
    "Legend behaviour. Confetti time!",
    "The ridge requests an autograph.",
    "Bear dance, maximum setting!",
    "You broke my tiny scoreboard!",
    "Frame this run immediately.",
    "Champions tap like that.",
  ],
};

export function pickMascotLine(
  state: MascotState,
  index: number,
): string {
  const lines = MASCOT_LINES[state];
  return lines[Math.abs(index) % lines.length]!;
}
