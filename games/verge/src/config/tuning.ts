// All balance numbers live here. Tuning changes happen in this
// file only; systems read these constants and stay pure.

export const BUILD_TAG = "v20261228-23";
export const GAME_NAME = "VERGE";
export const CANONICAL_URL = "https://ganeshks.com/games/verge/";

export const MAX_LEVEL = 100;
export const FIRST_SEGMENT_TILES = 5;
export const START_PAD_TILES = 2;
export const BALL_RADIUS_TILES = 0.17;
export const EDGE_GRACE_TILES = 0.07;
// Council fairness: generous grace while learning (levels 1-10),
// tapering to the standard grace by level 20.
export const EDGE_GRACE_EARLY_TILES = 0.10;
export const EDGE_GRACE_TAPER_END_LEVEL = 20;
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
  surgeAmplitude: 0.05,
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
  // Corner stars pay 4, so they demand a tighter line than the
  // clean-turn window (council mastery fix).
  cornerStarCollectRadiusTiles: 0.24,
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

// v23 (Ganesh: "make the roads even longer"): segments ~45%
// longer than v6. Width narrows from mid levels and turns per
// level drop (below) so bot death rates hold; level 1 widens
// per council fairness. Shortest turn gap L100: 3.8/3.85=987ms.
export const DIFFICULTY_BANDS: readonly DifficultyBand[] = [
  { level: 1, speedTilesPerSecond: 2.8, widthTiles: 1.36, segmentMinTiles: 7.8, segmentMaxTiles: 13.6 },
  { level: 10, speedTilesPerSecond: 2.95, widthTiles: 1.22, segmentMinTiles: 7.4, segmentMaxTiles: 12.9 },
  { level: 25, speedTilesPerSecond: 3.15, widthTiles: 1.12, segmentMinTiles: 6.7, segmentMaxTiles: 11.7 },
  { level: 50, speedTilesPerSecond: 3.4, widthTiles: 0.98, segmentMinTiles: 5.7, segmentMaxTiles: 10.2 },
  { level: 75, speedTilesPerSecond: 3.6, widthTiles: 0.93, segmentMinTiles: 4.6, segmentMaxTiles: 8.6 },
  { level: 100, speedTilesPerSecond: 3.85, widthTiles: 0.90, segmentMinTiles: 3.8, segmentMaxTiles: 6.7 },
];

export const TURNS_AT_LEVEL_1 = 15;
export const TURNS_CAP = 54;
export const TURNS_CAP_LEVEL = 88;

// Distance colour milestones (Ganesh 2026-12-29: at 50 metres
// the colour changes into blue). One tile is one metre. Each
// 50m band recolours curb/slab accents; renderer cross-fades
// over about a second after the milestone.
export const METRES_PER_TILE = 1;
export const DISTANCE_THEME_BAND_METRES = 50;
export interface DistanceTheme {
  name: string;
  curbTop: string;
  curbSide: string;
  slabSide: string;
  fogTint: string;
}
export const DISTANCE_THEMES: readonly DistanceTheme[] = [
  { name: "amber", curbTop: "#f2a11f", curbSide: "#b84a12",
    slabSide: "#c65312", fogTint: "#8fc6dc" },
  { name: "blue", curbTop: "#2f7fe0", curbSide: "#174a8f",
    slabSide: "#1d4e89", fogTint: "#7fb2e8" },
  { name: "violet", curbTop: "#8b5cf6", curbSide: "#4c2a8f",
    slabSide: "#55308f", fogTint: "#b7a6e8" },
  { name: "teal", curbTop: "#14b8a6", curbSide: "#0b5f56",
    slabSide: "#0e6b5e", fogTint: "#8fd8cf" },
  { name: "rose", curbTop: "#f04d7a", curbSide: "#8f1d3f",
    slabSide: "#9c2748", fogTint: "#e8a6bb" },
];
