// All tuning numbers live here. Balance changes happen in this
// file only. Values are the original single-file game's,
// preserved exactly by the 2026-12-28 refactor (including the
// Dec 23 retune: gentle first gates, mastery ramp later).
export const BUILD_TAG = "s20261228-16";

export const TUNING = {
  // Orb size (radius in px at scale 1)
  radiusMin: 14,
  radiusMax: 42,
  expandSeconds: 0.9, // hold: tiny to full swell
  shrinkSeconds: 0.55, // release: full swell to tiny

  // Physics (px/s^2 at unit 1, where unit = viewportHeight / 700).
  // Deliberately gentle and well damped: the orb should feel
  // floaty and obedient, never twitchy. Difficulty comes from
  // gates, not fighting physics.
  gravity: 800,
  buoyancyMax: 1900, // buoyancy at full swell; scales with size^exponent
  buoyancyExponent: 1.15,
  drag: 2.8, // exponential velocity damping, per second
  maxVy: 380,

  // World speed and gate cadence. Easy to start: slow, wide, far
  // apart. Hard to master: speed, squeeze and patterns arrive later.
  baseSpeed: 175, // px/s at unit 1, gates 1 to 5
  speedGrowthEarly: 1.04, // +4% per gate, gates 6 to 15
  speedGrowthLate: 1.015, // +1.5% per gate after 15
  speedFactorCap: 2.1,
  intervalStart: 1.45, // seconds between gates, early
  intervalEnd: 0.98, // seconds between gates, late
  gateWidth: 56,

  // Scoring
  gatePoints: 1,
  gemBasePoints: 10, // times size tier, times streak multiplier
  closePoints: 5,
  razorPoints: 15,
  closePx: 10,
  razorPx: 4,
  hitboxForgivenessPx: 2,

  deathFreezeSeconds: 0.4,
  razorSlowmoSeconds: 0.08,
  razorSlowmoScale: 0.35,

  // Run setup
  startSize: 0.35, // near hover: no lurch on first press
  firstGateClearancePx: 60, // first gate starts off-screen: ~1.6s of clear air
  gateCullMarginPx: 80,
  physicsStepSeconds: 1 / 120, // fixed substeps keep collision honest
  maxFrameSeconds: 0.05,
} as const;
