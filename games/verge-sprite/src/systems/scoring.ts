import {
  CLEAN_WINDOW_TILES,
  PERFECT_WINDOW_TILES,
  SCORE,
} from "../config";
import type { TurnTier } from "../core";

// Scoring economy: one second survived is one point; stars on
// the ribbon add 1, corner stars at a segment apex add 4.
// vs4: Perfect turns pay a capped streak bonus and a sustained
// Graze pays per second in the edge band; both are named with
// their points in the floater (round-03 P2).

export function turnTier(cornerOffsetTiles: number): TurnTier {
  const distance = Math.abs(cornerOffsetTiles);
  if (distance <= PERFECT_WINDOW_TILES) return "perfect";
  if (distance <= CLEAN_WINDOW_TILES) return "clean";
  return "edge";
}

export function scoreForRun(
  elapsedSeconds: number,
  starPoints: number,
  bonusPoints = 0,
): number {
  return Math.floor(elapsedSeconds * SCORE.perSecond)
    + starPoints + bonusPoints;
}

// Bonus for the Nth consecutive Perfect turn (streak is
// 1-based): +1, rising to +2 at the milestone streak. Pure
// so the milestone is unit-tested.
export function perfectStreakBonus(streak: number): number {
  if (streak <= 0) return 0;
  return streak >= SCORE.perfectStreakMilestone
    ? SCORE.perfectStreakMilestoneBonus : 1;
}

export function earlyLateLabel(offsetTiles: number, speed: number): string {
  const ms = Math.round((Math.abs(offsetTiles) / speed) * 1000);
  if (ms < 15) return "Right on the corner";
  return offsetTiles > 0 ? `${ms}ms late` : `Turned ${ms}ms early`;
}
