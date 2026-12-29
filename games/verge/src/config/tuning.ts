// All balance numbers live here. Tuning changes happen in this
// file only; systems read these constants and stay pure.

export const BUILD_TAG = "v20261228-17";
export const GAME_NAME = "VERGE";
export const CANONICAL_URL = "https://ganeshks.com/games/verge/";

export const MAX_LEVEL = 100;
export const FIRST_SEGMENT_TILES = 5;
export const START_PAD_TILES = 2;
export const BALL_RADIUS_TILES = 0.17;
export const EDGE_GRACE_TILES = 0.07;
// Input feel (v2 physics council): shorter lockout, a tap buffer
// for taps that land just inside the lockout, and a coyote window
// after support is lost. See systems/inputTiming.ts.
export const TAP_LOCKOUT_MS = 70;
export const TAP_BUFFER_MIN_MS = 35;
export const COYOTE_SECONDS = 0.052;
export const COYOTE_SUPPORT_GRACE_TILES = EDGE_GRACE_TILES + 0.04;
export const RESTART_GUARD_MS = 700;
export const TURN_LEAN_MS = 70;

// Turn quality windows. Tiers are internal only in v2 (ring size,
// speed surge, seam knot); nothing on screen names them and they
// carry no points. Scoring is time plus stars.
export const PERFECT_WINDOW_TILES = 0.14;
export const CLEAN_WINDOW_TILES = 0.32;
export const GRAZE_EDGE_TILES = 0.12;

export const SCORE = {
  // One second survived is one point.
  perSecond: 1,
  star: 1,
  cornerStar: 4,
} as const;

// Speed feel: start ease and the integral-compensated turn surge.
// The surge is one sine period, so its distance integral over the
// full period is zero; it never stacks (a new turn replaces it).
export const SPEED_FEEL = {
  startEaseFrom: 0.84,
  startEaseSeconds: 0.8,
  surgeAmplitude: 0.02,
  surgePeriodSeconds: 0.5,
  tempoRampTauSeconds: 0.07,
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
  starCollectRadiusTiles: 0.36,
} as const;

// Difficulty bands, interpolated smoothly between band edges in
// systems/levels.ts. v2 (Ganesh, council member): challenge from
// bends, not speed. v6 (Ganesh: "Make the turns steeper" /
// "More tight angle" / "It can have longer roads" / "In same
// direction"): headings render at a tight 60 degree angle, both
// travelling up-screen, and segments lengthen ~35% for longer
// straights. Width narrows a touch and speed rises a touch to
// compensate; shortest turn gap at level 100 is
// 2.6 / 3.85 = 675ms, above the 500ms floor.
export interface DifficultyBand {
  level: number;
  speedTilesPerSecond: number;
  widthTiles: number;
  segmentMinTiles: number;
  segmentMaxTiles: number;
}

export const DIFFICULTY_BANDS: readonly DifficultyBand[] = [
  { level: 1, speedTilesPerSecond: 2.8, widthTiles: 1.28, segmentMinTiles: 5.4, segmentMaxTiles: 9.4 },
  { level: 10, speedTilesPerSecond: 2.95, widthTiles: 1.24, segmentMinTiles: 5.1, segmentMaxTiles: 8.9 },
  { level: 25, speedTilesPerSecond: 3.15, widthTiles: 1.19, segmentMinTiles: 4.6, segmentMaxTiles: 8.1 },
  { level: 50, speedTilesPerSecond: 3.4, widthTiles: 1.12, segmentMinTiles: 3.9, segmentMaxTiles: 7 },
  { level: 75, speedTilesPerSecond: 3.6, widthTiles: 1.07, segmentMinTiles: 3.2, segmentMaxTiles: 5.9 },
  { level: 100, speedTilesPerSecond: 3.85, widthTiles: 1.02, segmentMinTiles: 2.6, segmentMaxTiles: 4.6 },
];

export const TURNS_AT_LEVEL_1 = 17;
export const TURNS_CAP = 60;
export const TURNS_CAP_LEVEL = 88;
