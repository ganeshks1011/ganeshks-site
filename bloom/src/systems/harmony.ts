// Adjacency harmony (2026-12-30, CityPark-inspired original):
// placement is legible before planting. One pure function is the
// single source of truth for both the ghost preview and the growth
// simulation, so the % the player sees is the % the plant gets.
// Bonus only: a plain tile grows at baseline, never slower.
import type { Cell, CropDef } from "../types";
import { cellCentre } from "../geometry";
import { companionNeighbours } from "./companions";

export const HARMONY_DECOR_RADIUS = 170;
export const HARMONY_DECOR_PER_KIND_PCT = 5;
export const HARMONY_DECOR_CAP_PCT = 10;
export const HARMONY_HABITAT_PCT = 10;
export const HARMONY_TOTAL_CAP_PCT = 43;

const HARMONY_DECOR_KINDS = new Set([
  "lantern", "pond", "torii", "bamboo", "sakura_tree",
  "bush", "flowers", "flowers_bush", "stones", "rocks",
]);

export interface DecorSpot { name: string; x: number; y: number }

export type HarmonySource =
  | "companion" | "decor" | "habitat" | "water" | "nitrogen" | "garden";

export interface Harmony {
  /** Growth-time multiplier applied by the sim (<= 1, bonus only). */
  factor: number;
  /** Speed bonus the preview shows, e.g. 20 means +20% faster. */
  speedPct: number;
  companionCount: number;
  decorKinds: string[];
  sources: HarmonySource[];
}

type Catalogue = Record<string, Pick<CropDef, "companions" | "nitrogen">>;

export interface HarmonyInput {
  cell: Cell;
  cropKey: string;
  cells: readonly Cell[];
  catalogue: Catalogue;
  decor: readonly DecorSpot[];
  /** Soft habitat condition met here (shade/sun/moist/spacing). */
  habitatMet?: boolean;
}

function neighboursOf(cell: Cell, cells: readonly Cell[]): Cell[] {
  return cells.filter((other) =>
    other !== cell &&
    Math.abs(other.col - cell.col) + Math.abs(other.row - cell.row) === 1);
}

function decorKindsNear(cell: Cell, decor: readonly DecorSpot[]): string[] {
  const [cx, cy] = cellCentre(cell);
  const kinds = new Set<string>();
  for (const item of decor) {
    if (!HARMONY_DECOR_KINDS.has(item.name)) continue;
    if (Math.hypot(item.x - cx, item.y - cy) <= HARMONY_DECOR_RADIUS) {
      kinds.add(item.name);
    }
  }
  return [...kinds].sort();
}

/**
 * Total growth factor for sowing cropKey on cell. Every factor the
 * sim applies lives here: companion hearts, decor harmony, soft
 * habitat, irrigation water, nitrogen neighbour, big-garden pace.
 * Clamped so speed never exceeds +43% (factor 0.7).
 */
export function harmonyFor(input: HarmonyInput): Harmony {
  const { cell, cropKey, cells, catalogue, decor, habitatMet } = input;
  const plots = cells.length;
  const neighbours = neighboursOf(cell, cells);
  const companionCount = Math.min(
    2, companionNeighbours(cell, cells, catalogue, cropKey).length);
  const decorKinds = decorKindsNear(cell, decor);
  const adjacentWater = neighbours.some((n) =>
    n.type === "pond" || n.type === "paddy" || n.type === "irrigation");
  const irrigated = plots >= 50 || adjacentWater;
  const nitrogen = neighbours.some((n) =>
    n.crop && catalogue[n.crop]?.nitrogen);

  const sources: HarmonySource[] = [];
  let factor = 1;
  if (plots >= 50) { factor *= 0.85; sources.push("garden"); }
  if (irrigated) { factor *= 0.78; sources.push("water"); }
  if (nitrogen) { factor *= 0.85; sources.push("nitrogen"); }
  if (habitatMet) {
    factor *= 1 / (1 + HARMONY_HABITAT_PCT / 100);
    sources.push("habitat");
  }
  if (companionCount > 0) {
    factor *= 1 / (1 + 0.1 * companionCount);
    sources.push("companion");
  }
  const decorPct = Math.min(
    HARMONY_DECOR_CAP_PCT, decorKinds.length * HARMONY_DECOR_PER_KIND_PCT);
  if (decorPct > 0) {
    factor *= 1 / (1 + decorPct / 100);
    sources.push("decor");
  }
  factor = Math.min(1, Math.max(0.7, factor));
  const speedPct = Math.min(
    HARMONY_TOTAL_CAP_PCT, Math.round((1 / factor - 1) * 100));
  return { factor, speedPct, companionCount, decorKinds, sources };
}
