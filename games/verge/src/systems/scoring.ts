import {
  CLEAN_WINDOW_TILES,
  PERFECT_WINDOW_TILES,
  SCORE,
} from "../config";
import type { TurnTier } from "../core";

// Scoring economy (v2): one second survived is one point; stars
// on the ribbon add 1, corner stars at a segment apex add 4.
// Turn tiers still exist as an internal quality judgement (ring
// size, speed surge, seam knot) but carry no points and are
// never shown to the player.

export function turnTier(cornerOffsetTiles: number): TurnTier {
  const distance = Math.abs(cornerOffsetTiles);
  if (distance <= PERFECT_WINDOW_TILES) return "perfect";
  if (distance <= CLEAN_WINDOW_TILES) return "clean";
  return "edge";
}

export function scoreForRun(elapsedSeconds: number, starPoints: number): number {
  return Math.floor(elapsedSeconds * SCORE.perSecond) + starPoints;
}

export function earlyLateLabel(offsetTiles: number, speed: number): string {
  const ms = Math.round((Math.abs(offsetTiles) / speed) * 1000);
  if (ms < 15) return "Right on the corner";
  return offsetTiles > 0 ? `${ms}ms late` : `Turned ${ms}ms early`;
}
