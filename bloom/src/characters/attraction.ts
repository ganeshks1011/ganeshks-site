// Pure animal attraction: scoring, presence state, transition detection
// and meter text. No DOM, Pixi, storage or clock access — time, cells,
// bounds and leaving state are passed in explicitly, so every rule is
// unit-testable and deterministic.
import { cellCentre } from "../geometry";
import { cellType } from "../state/index";
import type { Cell } from "../types";
import type {
  AnimalConfig, AnimalFriendRecord, AnimalPresence, AttractionResult,
  GardenBounds,
} from "./types";

export const RIPE_FAVOURITE_SCORE = 2;
export const GROWING_FAVOURITE_SCORE = 1;
export const FROG_POND_BONUS = 1;
export const STAYING_SCORE = 2;
export const CURIOUS_SCORE = 1;
/** Anchor sits this far from the favourite crop, away from garden centre. */
export const ANCHOR_OFFSET_X = 118;
export const ANCHOR_OFFSET_Y = 66;
export const ANCHOR_DROP_Y = 20;
export const ANCHOR_MIN_DIRECTION = 24;

export interface AttractionInput {
  cells: readonly Cell[];
  bounds: GardenBounds;
  /** Epoch ms until which a departing animal still lingers, if any. */
  leaveUntil?: number;
  now: number;
}

export function evaluateAttraction(
  cfg: AnimalConfig,
  input: AttractionInput,
): AttractionResult {
  const favCells = input.cells.filter(
    (cell) => cell.crop !== null && cfg.fav.includes(cell.crop),
  );
  const ripe = favCells.filter((cell) => cell.stage === "ripe");
  // Resting perennials keep their crop key but are not live plants:
  // they never attract or hold an animal (PR-033).
  const growing = favCells.filter(
    (cell) => cell.stage === "sprout" || cell.stage === "young");
  let score = ripe.length * RIPE_FAVOURITE_SCORE
    + growing.length * GROWING_FAVOURITE_SCORE;
  if (cfg.kind === "frog"
    && input.cells.some((cell) => cellType(cell) === "pond")) {
    score += FROG_POND_BONUS;
  }
  const anchorCell = ripe[0] ?? growing[0] ?? null;
  const anchor = anchorCell ? anchorFor(anchorCell, input.bounds) : null;
  const leaving = input.leaveUntil !== undefined
    && input.now < input.leaveUntil;
  const state = presenceState(cfg, input.cells.length, score, leaving);
  return {
    cfg,
    score,
    ripe: ripe.length,
    growing: growing.length,
    anchor,
    anchorCell,
    state,
    present: state === "staying" || state === "curious" || state === "leaving",
  };
}

function anchorFor(cell: Cell, bounds: GardenBounds) {
  const centre = cellCentre(cell);
  let dx = centre[0] - (bounds.minX + bounds.maxX) / 2;
  let dy = centre[1] - (bounds.minY + bounds.maxY) / 2;
  const magnitude = Math.hypot(dx, dy);
  if (magnitude < ANCHOR_MIN_DIRECTION) {
    dx = 0;
    dy = 1;
  } else {
    dx /= magnitude;
    dy /= magnitude;
  }
  return {
    x: centre[0] + dx * ANCHOR_OFFSET_X,
    y: centre[1] + dy * ANCHOR_OFFSET_Y + ANCHOR_DROP_Y,
    cell,
  };
}

function presenceState(
  cfg: AnimalConfig,
  plotCount: number,
  score: number,
  leaving: boolean,
): AnimalPresence {
  // Only favourite plants bring animals; the dog always stays. Meeting
  // an animal (animalFriends) is a record, never a presence override.
  if (cfg.always) return "staying";
  if (plotCount < cfg.unlock) return "early";
  if (score >= STAYING_SCORE) return "staying";
  if (score === CURIOUS_SCORE) return "curious";
  if (leaving) return "leaving";
  return "away";
}

export function attractionForCrop(
  animals: readonly AnimalConfig[],
  cropKey: string,
): AnimalConfig[] {
  return animals.filter((cfg) => cfg.fav.includes(cropKey));
}

export function animalMeterText(
  cfg: AnimalConfig,
  att: AttractionResult,
): string {
  switch (att.state) {
    case "early": return `${cfg.name} · ${cfg.unlock} plots`;
    case "staying": return `${cfg.name} staying`;
    case "curious": return `${cfg.name} curious`;
    case "leaving": return `${cfg.name} leaving`;
    case "away": return `${cfg.name} may visit`;
  }
}

export type AttractionTransition =
  | { type: "met"; cfg: AnimalConfig; att: AttractionResult }
  | { type: "curious"; cfg: AnimalConfig; att: AttractionResult }
  | { type: "leaving"; cfg: AnimalConfig; att: AttractionResult }
  | null;

/**
 * Decide what a presence change means, without side effects. The
 * controller applies records, toasts, discovery and analytics.
 */
export function detectTransition(
  cfg: AnimalConfig,
  prev: AnimalPresence | undefined,
  att: AttractionResult,
  record: AnimalFriendRecord | undefined,
): AttractionTransition {
  if (prev === undefined || prev === att.state) return null;
  if (att.state === "staying" && !record?.met) {
    return { type: "met", cfg, att };
  }
  if (att.state === "curious" && !record?.curiousSeen) {
    return { type: "curious", cfg, att };
  }
  if (att.state === "away" && (prev === "staying" || prev === "curious")) {
    return { type: "leaving", cfg, att };
  }
  return null;
}
