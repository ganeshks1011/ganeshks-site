import {
  CLEAN_WINDOW_TILES,
  MAX_COMBO_MULTIPLIER,
  NON_PERFECTS_TO_RESET_COMBO,
  PERFECT_WINDOW_TILES,
  SCORE,
} from "../config";
import type { TurnTier } from "../core";

// Scoring economy: distance pays a little, Perfect turns build a
// combo multiplier, graze and edge sparks pay for riding where
// falling is one tap away. Safe centre play survives and scores
// under half of an edge-riding run on the same seed.

export function turnTier(cornerOffsetTiles: number): TurnTier {
  const distance = Math.abs(cornerOffsetTiles);
  if (distance <= PERFECT_WINDOW_TILES) return "perfect";
  if (distance <= CLEAN_WINDOW_TILES) return "clean";
  return "edge";
}

export function turnPoints(tier: TurnTier): number {
  if (tier === "perfect") return SCORE.perfectTurn;
  if (tier === "clean") return SCORE.cleanTurn;
  return SCORE.edgeTurn;
}

export interface Combo {
  perfectStreak: number;
  nonPerfects: number;
  multiplier: number;
}

export function createCombo(): Combo {
  return { perfectStreak: 0, nonPerfects: 0, multiplier: 1 };
}

export function applyTurnToCombo(combo: Combo, tier: TurnTier): Combo {
  if (tier === "perfect") {
    const perfectStreak = combo.perfectStreak + 1;
    return {
      perfectStreak,
      nonPerfects: 0,
      multiplier: Math.min(
        MAX_COMBO_MULTIPLIER,
        1 + Math.floor(perfectStreak / 2),
      ),
    };
  }
  const nonPerfects = combo.nonPerfects + 1;
  if (nonPerfects >= NON_PERFECTS_TO_RESET_COMBO) return createCombo();
  return { ...combo, nonPerfects };
}

export function earlyLateLabel(offsetTiles: number, speed: number): string {
  const ms = Math.round((Math.abs(offsetTiles) / speed) * 1000);
  if (ms < 15) return "Right on the corner";
  return offsetTiles > 0 ? `${ms}ms late` : `Turned ${ms}ms early`;
}
