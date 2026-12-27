// Growth tiers by unlock: 10s ... 2d maximum. Pure functions.
import type { CropDef } from "../types";
export const GROW_TIERS = [10e3,30e3,60e3,3*60e3,10*60e3,30*60e3,3600e3,3*3600e3,6*3600e3,12*3600e3,24*3600e3,36*3600e3,48*3600e3] as const;
export const GROW_LABELS = ["10s","30s","1m","3m","10m","30m","1h","3h","6h","12h","1d","36h","2d"] as const;
export function growTier(crop: Pick<CropDef, "unlock">): number {
  const unlock = crop.unlock || 0;
  const thresholds = [0,6,12,20,28,36,44,52,60,68,76,84,92];
  let tier = 0;
  thresholds.forEach((t, i) => { if (unlock >= t) tier = i; });
  return tier;
}
export function realGrowMs(crop: Pick<CropDef, "unlock">): number { return GROW_TIERS[growTier(crop)]; }
export function growLabel(crop: Pick<CropDef, "unlock">): string { return GROW_LABELS[growTier(crop)]; }
export function growthProgress(stage: string, plantedAt: number | undefined, ripeAt: number | undefined, now: number): number {
  if (stage === "ripe") return 1;
  if (!ripeAt) return 0;
  const start = plantedAt || ripeAt - 60000;
  return Math.max(0, Math.min(1, (now - start) / Math.max(1, ripeAt - start)));
}
