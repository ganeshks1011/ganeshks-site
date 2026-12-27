// Growth tiers by unlock: 10s ... 2d maximum. Pure functions, plus
// the one dev-fast edge read (explicit local flag only, PR-017).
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

/** Hard ceiling for real growth, habitat slowdown included (PR-016). */
export const MAX_GROW_MS = 48 * 3600e3;
/** Real growth with a habitat/condition factor, never past 2 days. */
export function cappedGrowMs(baseMs: number, factor: number): number {
  const safeBase = Number.isFinite(baseMs) && baseMs > 0 ? baseMs : 0;
  const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : 1;
  return Math.min(MAX_GROW_MS, Math.round(safeBase * safeFactor));
}
/**
 * Dev-fast is enabled ONLY by the explicit local flag
 * `bloom-dev=1`. A shared `?dev=fast` link must never fast-grow a
 * real garden (PR-017), so the URL is deliberately not consulted
 * here; `state.proto` (derived from the URL at boot) is not enough.
 */
export function isDevFastFlag(value: string | null | undefined): boolean {
  return value === "1";
}
export function devFastActive(): boolean {
  try { return isDevFastFlag(localStorage.getItem("bloom-dev")); }
  catch { return false; }
}
/** Plant/regrow duration: proto pace only under the local dev flag. */
export function growMsFor(
  crop: Pick<CropDef, "unlock" | "grow">, factor: number, devFast: boolean,
): number {
  const safeFactor = Number.isFinite(factor) && factor > 0 ? factor : 1;
  return devFast && Number.isFinite(crop.grow) && crop.grow > 0
    ? Math.round(crop.grow * safeFactor)
    : cappedGrowMs(realGrowMs(crop), safeFactor);
}
