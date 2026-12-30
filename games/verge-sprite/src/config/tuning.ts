// All balance numbers live here. Tuning changes happen in this
// file only; systems read these constants and stay pure.

export const BUILD_TAG = "vs20261229-1";
export const GAME_NAME = "VERGE Sprite";
export const CANONICAL_URL = "https://ganeshks.com/games/verge-sprite/";

export const MAX_LEVEL = 100;
// v27 (Ganesh: "Make the roads longer so you dont have to hit
// turn too soon initially"): calm opening ramp every run.
// First turn at 8 tiles (~2.6s at L1 speed), then segment
// lengths scale down over the first five turns to full v26
// pace. Index-based, so every mode and restart gets it.
export const FIRST_SEGMENT_TILES = 8;
export const OPENING_RAMP: readonly number[] = [
  2.2, 1.9, 1.6, 1.35, 1.15,
];
export const START_PAD_TILES = 2;
export const BALL_RADIUS_TILES = 0.17;
export const EDGE_GRACE_TILES = 0.07;
// Council fairness: generous grace while learning (levels 1-10),
// tapering to the standard grace by level 20.
export const EDGE_GRACE_EARLY_TILES = 0.12;
export const EDGE_GRACE_TAPER_END_LEVEL = 20;
// Input feel (v2 physics council): shorter lockout, a tap buffer
// for taps that land just inside the lockout, and a coyote window
// after support is lost. See systems/inputTiming.ts.
export const TAP_LOCKOUT_MS = 45;
export const TAP_BUFFER_MIN_MS = 20;
export const COYOTE_SECONDS = 0.052;
export const COYOTE_SUPPORT_GRACE_TILES = EDGE_GRACE_TILES + 0.04;
export const RESTART_GUARD_MS = 250;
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
  startEaseFrom: 0.92,
  startEaseSeconds: 0.35,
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

// v26 (Ganesh 2026-12-29: cluttered, palette clash, low
// framerate, "in zig zag it is fast and user changes the ball
// direction multiple times. It is not engaging"): pace reverses
// the v23 long roads. Mean segment / speed is the turn cadence:
// L1 3.8/3.1 = 1.23s (8.1 turns/10s, was 3.8s / 2.6), L100
// 2.4/4.4 = 0.55s (18.3/10s). Shortest L100 gap
// 2.0/4.4 = 455ms, above the 370ms fairness floor. Width and
// early grace widened after bot regression showed frequent
// bends alone pushed L1 casual death to 76%.
export const DIFFICULTY_BANDS: readonly DifficultyBand[] = [
  { level: 1, speedTilesPerSecond: 3.1, widthTiles: 1.45, segmentMinTiles: 3.0, segmentMaxTiles: 4.6 },
  { level: 10, speedTilesPerSecond: 3.35, widthTiles: 1.32, segmentMinTiles: 2.7, segmentMaxTiles: 4.0 },
  { level: 25, speedTilesPerSecond: 3.6, widthTiles: 1.20, segmentMinTiles: 2.45, segmentMaxTiles: 3.6 },
  { level: 50, speedTilesPerSecond: 3.9, widthTiles: 1.10, segmentMinTiles: 2.25, segmentMaxTiles: 3.25 },
  { level: 75, speedTilesPerSecond: 4.15, widthTiles: 1.02, segmentMinTiles: 2.1, segmentMaxTiles: 3.0 },
  { level: 100, speedTilesPerSecond: 4.4, widthTiles: 0.98, segmentMinTiles: 2.0, segmentMaxTiles: 2.8 },
];

export const TURNS_AT_LEVEL_1 = 24;
export const TURNS_CAP = 90;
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
  // v26 complementary system: teal-blue world, one warm amber
  // accent (blue/orange complement). Milestone hues stay muted
  // and analogous to the ocean so bands harmonise, not clash.
  { name: "amber", curbTop: "#e8a33d", curbSide: "#9a4a28",
    slabSide: "#9c6644", fogTint: "#a8d4e2" },
  { name: "blue", curbTop: "#5ea8d8", curbSide: "#2f6fa3",
    slabSide: "#3d6b8a", fogTint: "#a9cfe8" },
  { name: "violet", curbTop: "#a9a8dd", curbSide: "#5d5fa8",
    slabSide: "#5f6396", fogTint: "#c3c8e8" },
  { name: "teal", curbTop: "#3fb3a4", curbSide: "#1f7a70",
    slabSide: "#357a72", fogTint: "#a9ddd6" },
  { name: "rose", curbTop: "#e8a0ae", curbSide: "#a84a63",
    slabSide: "#96606e", fogTint: "#e3c3cb" },
];
