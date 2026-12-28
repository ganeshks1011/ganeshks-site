// Companion Hearts (PR-180): pure pair evaluation. Friendly
// neighbouring pairs grow a little faster; bonus only, never a
// penalty for planting alone. No DOM, Pixi, storage or clock.
import type { Cell, CropDef } from "../types";

export const COMPANION_BONUS_PER_NEIGHBOUR = 0.1;
export const COMPANION_BONUS_CAP = 0.2;
export const MAX_HEART_PAIRS_DRAWN = 24;

export interface CompanionPair {
  a: Cell; b: Cell; bonus: number;
}

type Catalogue = Record<string, Pick<CropDef, "companions">>;

const LIVE_STAGES = new Set(["sprout", "young", "ripe"]);

export function isLiveCrop(cell: Pick<Cell, "crop" | "stage">): boolean {
  return !!cell.crop && LIVE_STAGES.has(cell.stage);
}

export function areCompanions(
  a: string | null | undefined, b: string | null | undefined,
  catalogue: Catalogue,
): boolean {
  if (!a || !b || a === b) return false;
  return !!catalogue[a]?.companions?.includes(b);
}

/** Growth-time factor for n companion neighbours: +10% speed each,
 *  capped at +20% (time factor 1/1.1, then 1/1.2). Solo = 1. */
export function companionFactor(neighbourCount: number): number {
  const n = Math.max(0, Math.min(2, Math.floor(neighbourCount) || 0));
  return 1 / (1 + COMPANION_BONUS_PER_NEIGHBOUR * n);
}

export function companionNeighbours(
  cell: Cell, cells: readonly Cell[], catalogue: Catalogue,
  cropKey: string | null = cell.crop,
): Cell[] {
  if (!cropKey) return [];
  return cells.filter((other) =>
    other !== cell && isLiveCrop(other) &&
    Math.abs(other.col - cell.col) + Math.abs(other.row - cell.row) === 1 &&
    areCompanions(cropKey, other.crop, catalogue));
}

/** Every friendly pair once, evaluated in one pass per garden change. */
export function evaluateCompanions(
  cells: readonly Cell[], catalogue: Catalogue,
): CompanionPair[] {
  const byCoord = new Map(cells.map((c) => [c.col + "," + c.row, c]));
  const pairs: CompanionPair[] = [];
  for (const cell of cells) {
    if (!isLiveCrop(cell)) continue;
    // East + south only, so each shared edge is visited once.
    for (const [dc, dr] of [[1, 0], [0, 1]] as const) {
      const other = byCoord.get((cell.col + dc) + "," + (cell.row + dr));
      if (other && isLiveCrop(other) &&
          areCompanions(cell.crop, other.crop, catalogue)) {
        pairs.push({ a: cell, b: other, bonus: COMPANION_BONUS_PER_NEIGHBOUR });
      }
    }
  }
  return pairs;
}

/** Hearts yield to the primary indicator (droplet/pest/ripe, PR-065). */
export function pairHeartsVisible(pair: CompanionPair): boolean {
  return [pair.a, pair.b].every((cell) =>
    !cell.pest && cell.stage !== "ripe" &&
    !((cell.stage === "sprout" || cell.stage === "young") && !cell.watered));
}
