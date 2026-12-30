import {
  DIFFICULTY_BANDS,
  DISTANCE_THEME_BAND_METRES,
  DISTANCE_THEMES,
  EDGE_GRACE_EARLY_TILES,
  EDGE_GRACE_TAPER_END_LEVEL,
  EDGE_GRACE_TILES,
  MAX_LEVEL,
  TURNS_AT_LEVEL_1,
  TURNS_CAP,
  TURNS_CAP_LEVEL,
  type DifficultyBand,
} from "../config";
import { clamp, lerp } from "../core";

export interface Difficulty {
  level: number;
  speedTilesPerSecond: number;
  widthTiles: number;
  segmentMinTiles: number;
  segmentMaxTiles: number;
}

export function clampLevel(level: number): number {
  return Math.round(clamp(level, 1, MAX_LEVEL));
}

// Smooth interpolation between the council's difficulty bands, so
// level 37 sits between the 25 and 50 rows instead of jumping.
export function difficultyAt(level: number): Difficulty {
  const target = clampLevel(level);
  let lower: DifficultyBand = DIFFICULTY_BANDS[0]!;
  let upper: DifficultyBand = DIFFICULTY_BANDS[DIFFICULTY_BANDS.length - 1]!;
  for (let i = 0; i < DIFFICULTY_BANDS.length - 1; i += 1) {
    const a = DIFFICULTY_BANDS[i]!;
    const b = DIFFICULTY_BANDS[i + 1]!;
    if (target >= a.level && target <= b.level) {
      lower = a;
      upper = b;
      break;
    }
  }
  const span = upper.level - lower.level;
  const t = span === 0 ? 0 : (target - lower.level) / span;
  return {
    level: target,
    speedTilesPerSecond: lerp(
      lower.speedTilesPerSecond, upper.speedTilesPerSecond, t),
    widthTiles: lerp(lower.widthTiles, upper.widthTiles, t),
    segmentMinTiles: lerp(lower.segmentMinTiles, upper.segmentMinTiles, t),
    segmentMaxTiles: lerp(lower.segmentMaxTiles, upper.segmentMaxTiles, t),
  };
}

// Turns in a finite level: 17 at level 1, rising to 60 by level
// 88, then capped. A level 100 run is about 45-60 seconds played
// well; a level 1 run is about 25 seconds.
export function turnsForLevel(level: number): number {
  const target = clampLevel(level);
  if (target >= TURNS_CAP_LEVEL) return TURNS_CAP;
  const t = (target - 1) / (TURNS_CAP_LEVEL - 1);
  return Math.round(lerp(TURNS_AT_LEVEL_1, TURNS_CAP, t));
}

// Endless and daily difficulty: one level every six turns
// (v26 frequent bends would ramp 2x too fast at three).
export function endlessLevelAtTurns(turns: number): number {
  return clampLevel(1 + Math.floor(turns / 6));
}

// Fairness floor: time between two turns on the shortest segment
// at this level. v2 challenge comes from bends, not speed, so
// level 100 stays at or above 500ms; turns are anticipated from
// the visible ridge, never reacted to blind.
export function shortestTurnIntervalMs(level: number): number {
  const difficulty = difficultyAt(level);
  return (difficulty.segmentMinTiles / difficulty.speedTilesPerSecond) * 1000;
}

// Edge grace by level: 0.10 while learning, tapering to the
// standard 0.07 by level 20 (council fairness fix).
export function edgeGraceForLevel(level: number): number {
  const target = clampLevel(level);
  if (target >= EDGE_GRACE_TAPER_END_LEVEL) return EDGE_GRACE_TILES;
  const t = (target - 1) / (EDGE_GRACE_TAPER_END_LEVEL - 1);
  return lerp(EDGE_GRACE_EARLY_TILES, EDGE_GRACE_TILES, t);
}

// Distance theme band: 0 amber, 1 blue at 50m, then violet,
// teal, rose, cycling every 250m.
export function distanceThemeIndex(distanceMetres: number): number {
  const band = Math.floor(
    Math.max(0, distanceMetres) / DISTANCE_THEME_BAND_METRES);
  return band % DISTANCE_THEMES.length;
}
