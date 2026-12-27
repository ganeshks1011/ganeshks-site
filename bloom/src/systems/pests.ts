// Pest metadata + pure nibble maths. Deterrent checks need garden
// state, so they stay as injected predicates in the game layer.
import type { Cell } from "../types";
export type PestKind = "rodent" | "aphid" | "bird" | "snail" | "boar";
export interface PestDef { name: string; sprite: string; fix: string }
export const PEST_DEFS: Record<PestKind, PestDef> = {
  rodent: { name: "Rodent", sprite: "pest_rodent", fix: "Cat or dog nearby" },
  aphid: { name: "Aphids", sprite: "pest_aphid", fix: "Herbs bring ladybugs" },
  bird: { name: "Bird", sprite: "pest_bird", fix: "Scarecrow or deer" },
  snail: { name: "Snail", sprite: "pest_snail", fix: "Frog by the pond" },
  boar: { name: "Boar", sprite: "pest_boar", fix: "Fence, tanuki or dog" },
};
export const PEST_GAIT: Record<PestKind, { bob: number; rate: number }> = {
  rodent: { bob: 2.4, rate: 1 / 140 }, aphid: { bob: .8, rate: 1 / 90 },
  bird: { bob: 3.4, rate: 1 / 200 }, snail: { bob: .5, rate: 1 / 700 },
  boar: { bob: 2.8, rate: 1 / 260 },
};
export function nibbleLevel(cell: Pick<Cell, "nibble" | "nibbled">): number {
  return Math.max(0, Math.min(3, cell.nibble || (cell.nibbled ? 1 : 0)));
}
export function nibbleCut(cell: Pick<Cell, "nibble" | "nibbled">): number { return nibbleLevel(cell) * 10; }
export function pestHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Pest arrival/deterrence is evaluated per 6-hour window. */
export const PEST_WINDOW_MS = 6 * 3600e3;
export function pestWindow(now: number): number {
  return Math.floor(now / PEST_WINDOW_MS);
}
/**
 * The resident dog deters SOME rodent/boar pressure, never all of it
 * (PR-033/PR-042): coverage is deterministic per plot + window, so a
 * pest that arrives is not flicker-cleared a minute later, yet both
 * pests stay reachable in normal play despite the always-resident
 * dog. Cat (rodent) and tanuki/fence (boar) remain full deterrents
 * in the controller. Thresholds are coverage, not economy tuning.
 */
export const DOG_DETER_COVERAGE: Partial<Record<PestKind, number>> = {
  rodent: 67, boar: 50,
};
export function dogDetersPest(
  kind: PestKind, col: number, row: number, window: number,
): boolean {
  const coverage = DOG_DETER_COVERAGE[kind];
  if (coverage === undefined) return false;
  return pestHash(`dog-${kind}-${window}-${col},${row}`) % 100 < coverage;
}
