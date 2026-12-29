// PERF LAB tuning. Balance/numbers live here only.
export const BUILD_TAG = "p20261228-1";

export const SCENE = {
  seed: 20261228,
  roadSegments: 36,
  segmentLength: 4,
  roadWidth: 2.2,
  orbSpeed: 3.2, // units per second along the road
  maxIslands: 90,
  maxTrees: 900,
  maxClouds: 120,
  gems: 28,
  baseStress: 1,
  maxStress: 3,
} as const;

export const COLORS = {
  skyTop: 0x2e7fc2,
  skyHorizon: 0xcfe9f7,
  ocean: 0x1593a8,
  asphalt: 0x3a3f47,
  curb: 0xf5b921,
  dash: 0xf2f2ea,
  cliff: 0x9a6a4a,
  grass: 0x4da653,
  trunk: 0x6b4a2f,
  canopy: 0x2e7d43,
  cloud: 0xffffff,
  gem: 0xffc93c,
  waterfall: 0xbfeaff,
  orb: 0x0d9488,
} as const;
