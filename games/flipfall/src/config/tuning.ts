// Gameplay tuning. Values carried over from the original
// single-file game; change balance here, nowhere else.
export const TUNING = {
  gravity: 2700, // px/s^2, snappy fall
  flipImpulse: 560, // instant velocity toward new gravity
  terminalVelocity: 980, // max fall speed px/s
  startSpeed: 330, // world scroll speed px/s
  maxSpeed: 820,
  speedRamp: 7.5, // +px/s every second alive
  nearMissPx: 30, // clearance under this pays a close-call bonus
  hitboxScale: 0.82, // forgiving collision circle vs drawn radius
  playerRadius: 16, // at scale 1
  orbRadius: 11,
  earlyScore: 3, // gentler blocks while score is below this
  earlyMaxBlockRatio: 0.3, // of play height
  maxBlockRatio: 0.46,
  minBlockRatio: 0.16,
  // Fairness: after a tall block, an opposite-side block is capped
  // so the flip across always has room to land.
  tallBlockRatio: 0.38,
  oppositeCapRatio: 0.38,
  blockWidthMin: 36,
  blockWidthSpan: 22,
  spawnLeadPx: 60, // spawn this far past the right edge
  firstSpawnRatio: 0.55, // of play width, before first block spawns
  gapTimeStart: 1.25, // seconds between spawns at run start
  gapTimeDecay: 0.006, // per second alive
  gapTimeMin: 0.92, // floor: always time to flip across and land
  gapJitterMin: 0.9,
  gapJitterSpan: 0.45,
  orbChance: 0.62,
  orbRiskyChance: 0.45, // orbs hugging the block tip: risk/reward
  orbCountMin: 3,
  orbCountSpan: 3,
  orbSpacing: 50,
  orbArcLift: 16,
  orbRiskyOffset: 46, // from block tip toward open space
  orbSafeOffset: 52, // from opposite rail
  orbEdgeMargin: 6, // orbs never clip a rail
  streakWindowSeconds: 4, // bonus streak expires without a bonus
  paletteEvery: 10, // score points per palette shift
  retryGuardMs: 700, // dead taps ignored this long (no accidents)
  deadPanelDelayMs: 420,
  maxFrameSeconds: 0.033,
  readyBouncePx: 34,
  readyBounceMs: 380,
  trailLength: 16,
  starCount: 90,
  idleScrollSpeed: 26,
} as const;

export const SHARE_URL = "https://ganeshks.com/games/flipfall/";
export const BUILD_TAG = "f20261228-1";
