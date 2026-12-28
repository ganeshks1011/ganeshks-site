// All balance numbers live here. Tuning changes happen in this
// file only; systems read these constants and stay pure.

export const BUILD_TAG = "v20261228-1";
export const GAME_NAME = "VERGE";
export const CANONICAL_URL = "https://ganeshks.com/games/verge/";

export const MAX_LEVEL = 100;
export const FIRST_SEGMENT_TILES = 5;
export const START_PAD_TILES = 2;
export const BALL_RADIUS_TILES = 0.17;
export const EDGE_GRACE_TILES = 0.07;
export const TAP_LOCKOUT_MS = 90;
export const RESTART_GUARD_MS = 700;
export const TURN_LEAN_MS = 70;

export const PERFECT_WINDOW_TILES = 0.14;
export const CLEAN_WINDOW_TILES = 0.32;
export const GRAZE_EDGE_TILES = 0.12;
export const MAX_COMBO_MULTIPLIER = 8;
export const NON_PERFECTS_TO_RESET_COMBO = 3;

export const SCORE = {
  distancePerTile: 1,
  perfectTurn: 25,
  cleanTurn: 10,
  edgeTurn: 3,
  spark: 15,
  grazePerSecond: 8,
  portalBonus: 40,
  finishBonusBase: 100,
  finishBonusPerLevel: 5,
} as const;

export const MODIFIER = {
  narrowWidthTiles: 0.65,
  slickDriftTiles: 0.22,
  slickDriftTauSeconds: 0.09,
  tempoFastFactor: 1.25,
  tempoSlowFactor: 0.8,
  windPushTilesPerSecond: 0.18,
  slidingAmplitudeTiles: 0.25,
  slidingPeriodSeconds: 2,
  portalRingLaneTiles: 0.34,
  sparkCollectRadiusTiles: 0.3,
} as const;

// Difficulty bands from the council verdict, interpolated smoothly
// between band edges in systems/levels.ts.
export interface DifficultyBand {
  level: number;
  speedTilesPerSecond: number;
  widthTiles: number;
  segmentMinTiles: number;
  segmentMaxTiles: number;
}

export const DIFFICULTY_BANDS: readonly DifficultyBand[] = [
  { level: 1, speedTilesPerSecond: 2.6, widthTiles: 1.15, segmentMinTiles: 4, segmentMaxTiles: 7 },
  { level: 10, speedTilesPerSecond: 3.0, widthTiles: 1.05, segmentMinTiles: 4, segmentMaxTiles: 7 },
  { level: 25, speedTilesPerSecond: 3.6, widthTiles: 0.97, segmentMinTiles: 3.5, segmentMaxTiles: 6 },
  { level: 50, speedTilesPerSecond: 4.3, widthTiles: 0.9, segmentMinTiles: 3, segmentMaxTiles: 5 },
  { level: 75, speedTilesPerSecond: 4.9, widthTiles: 0.85, segmentMinTiles: 2.5, segmentMaxTiles: 4.5 },
  { level: 100, speedTilesPerSecond: 5.4, widthTiles: 0.82, segmentMinTiles: 2, segmentMaxTiles: 4 },
];

export const TURNS_AT_LEVEL_1 = 17;
export const TURNS_CAP = 60;
export const TURNS_CAP_LEVEL = 88;
