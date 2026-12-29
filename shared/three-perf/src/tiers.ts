import type { PerfBudgets, QualityTierId, TierSettings } from "./types";

// Tier order best -> cheapest. The governor walks this ladder one
// step at a time; it never jumps two tiers in one decision.
export const TIER_ORDER: readonly QualityTierId[] = [
  "cinematic",
  "balanced",
  "fast",
];

// Numbers from the 2026-12-28 framework research checklist:
// DPR <= 1.5 default, one 1024 shadow light on phones, post <= 1
// pass, draw calls <= 100, triangles <= 250k.
export const TIERS: Readonly<Record<QualityTierId, TierSettings>> = {
  cinematic: {
    id: "cinematic",
    maxPixelRatio: 2,
    shadowMapSize: 2048,
    transparency: true,
    postProcessing: true,
    envIntensity: 1,
    particleScale: 1,
    propScale: 1,
  },
  balanced: {
    id: "balanced",
    maxPixelRatio: 1.5,
    shadowMapSize: 1024,
    transparency: true,
    postProcessing: false,
    envIntensity: 0.85,
    particleScale: 0.6,
    propScale: 0.75,
  },
  fast: {
    id: "fast",
    maxPixelRatio: 1,
    shadowMapSize: 512,
    transparency: false,
    postProcessing: false,
    envIntensity: 0.5,
    particleScale: 0.25,
    propScale: 0.45,
  },
};

export const DEFAULT_BUDGETS: PerfBudgets = {
  maxDrawCalls: 100,
  maxTriangles: 250_000,
  maxPixelRatio: 1.5,
  maxFrameMs: 16.7,
};

export function settingsFor(tier: QualityTierId): TierSettings {
  return TIERS[tier];
}

/** One step cheaper, or null when already at the cheapest tier. */
export function tierBelow(tier: QualityTierId): QualityTierId | null {
  const index = TIER_ORDER.indexOf(tier);
  return index < TIER_ORDER.length - 1 ? TIER_ORDER[index + 1] : null;
}

/** One step prettier, or null when already at the top tier. */
export function tierAbove(tier: QualityTierId): QualityTierId | null {
  const index = TIER_ORDER.indexOf(tier);
  return index > 0 ? TIER_ORDER[index - 1] : null;
}

/** Effective pixel ratio: device ratio clamped by the tier cap. */
export function cappedPixelRatio(
  devicePixelRatio: number,
  tier: QualityTierId,
): number {
  const cap = TIERS[tier].maxPixelRatio;
  return Math.min(Math.max(devicePixelRatio, 1), cap);
}
