// Save schema: version, validation and migrations in one place.
// Every save entering Bloom (local storage, save file, backup link,
// undo snapshot) passes through here before touching game state.
// Old saves are a compatibility contract: fields are never renamed
// or removed without a migration step below.
import { CROPS } from "../plants/catalog";
import { FRONTIER, freshState, sanitizeGardenName } from "../state/land";
import type { Cell, CellType, SaveState, Stage } from "../types";
import { digDecorDef } from "../systems/index";
import type { DigSpot, MysteryPacket } from "../systems/index";

export const SAVE_SCHEMA_VERSION = 3;
export const MAX_SAVE_CELLS = 1000;
export const MAX_SAVE_COINS = 1e9;
export const MAX_SAVE_BYTES = 2_000_000;

export type SaveErrorCode =
  | "not-a-save" | "no-plots" | "too-big" | "bad-coins" | "bad-plot"
  | "unknown-plant" | "newer-schema" | "storage" | "corrupt";

export class SaveError extends Error {
  readonly code: SaveErrorCode;
  constructor(code: SaveErrorCode, message: string) {
    super(message);
    this.name = "SaveError";
    this.code = code;
  }
}

const STAGES: readonly Stage[] = ["empty", "sprout", "young", "ripe", "resting"];
const CELL_TYPES: readonly CellType[] = ["soil", "pond", "paddy", "irrigation"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Schema version of a raw save; absent means pre-versioning (v2 era). */
export function schemaVersionOf(raw: unknown): number {
  if (!isRecord(raw)) return 0;
  const version = Number(raw.schemaVersion);
  return Number.isInteger(version) && version > 0 ? version : 2;
}

function validateCell(raw: unknown, seen: Set<string>): Cell | null {
  if (!isRecord(raw)) {
    throw new SaveError("bad-plot", "One plot in that save looks wrong.");
  }
  const col = Number(raw.col);
  const row = Number(raw.row);
  if (!Number.isInteger(col) || !Number.isInteger(row)
    || Math.abs(col) > 100 || Math.abs(row) > 100) {
    throw new SaveError("bad-plot", "One plot is in the wrong place.");
  }
  const key = `${col},${row}`;
  if (seen.has(key)) return null;
  seen.add(key);
  const crop = typeof raw.crop === "string" && raw.crop ? raw.crop : null;
  if (crop && !CROPS[crop]) {
    throw new SaveError(
      "unknown-plant",
      "That save has a plant this Bloom does not know.",
    );
  }
  const stage = STAGES.includes(raw.stage as Stage)
    ? raw.stage as Stage
    : crop ? "young" : "empty";
  const cell: Cell = { ...raw, col, row, crop, stage };
  if (cell.variant !== true) delete cell.variant;
  if (cell.mystery !== true) delete cell.mystery;
  if (cell.type && !CELL_TYPES.includes(cell.type)) cell.type = "soil";
  for (const field of ["plantedAt", "ripeAt", "freshUntil"] as const) {
    const value = cell[field];
    if (value != null && !Number.isFinite(Number(value))) delete cell[field];
    else if (value != null) cell[field] = Number(value);
  }
  return cell;
}

/**
 * Validate an untrusted save and return a normalized SaveState.
 * Throws SaveError with a player-readable message; never mutates input.
 */
export function validateSaveState(rawInput: unknown): SaveState {
  if (!isRecord(rawInput)) {
    throw new SaveError("not-a-save", "That is not a Bloom save.");
  }
  // Deep-clone at the boundary: validation/normalization must never
  // mutate the caller's nested objects (goal, grownEver, cells).
  // Unknown legacy fields still round-trip through the clone.
  const raw = JSON.parse(JSON.stringify(rawInput)) as Record<string, unknown>;
  if (schemaVersionOf(raw) > SAVE_SCHEMA_VERSION) {
    throw new SaveError(
      "newer-schema",
      "That save is from a newer Bloom. Update Bloom first.",
    );
  }
  if (!Array.isArray(raw.cells) || raw.cells.length === 0) {
    throw new SaveError("no-plots", "No garden plots in that save.");
  }
  if (raw.cells.length > MAX_SAVE_CELLS) {
    throw new SaveError("too-big", "That garden is too big to load.");
  }
  const coins = Number(raw.coins);
  if (!Number.isFinite(coins) || coins < 0 || coins > MAX_SAVE_COINS) {
    throw new SaveError("bad-coins", "The coin count looks wrong.");
  }
  const seen = new Set<string>();
  const cells: Cell[] = [];
  for (const rawCell of raw.cells) {
    const cell = validateCell(rawCell, seen);
    if (cell) cells.push(cell);
  }
  if (cells.length === 0) {
    throw new SaveError("no-plots", "No garden plots in that save.");
  }
  const state: SaveState = {
    ...freshState(),
    ...(raw as Partial<SaveState>),
    cells,
    coins: Math.floor(coins),
  };
  return normalizeSaveState(state);
}


function stringList(value: unknown, cap: number): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((id) => typeof id === "string" && id.length <= 128)
    .slice(-cap);
}

function numberRecord(value: unknown): Record<string, number> {
  if (!isRecord(value)) return {};
  const out: Record<string, number> = {};
  for (const [key, entry] of Object.entries(value)) {
    const count = Number(entry);
    if (key.length <= 64 && Number.isFinite(count)) {
      out[key] = Math.max(0, Math.min(1e9, Math.floor(count)));
    }
  }
  return out;
}

function finiteOr(value: unknown, fallback: number): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

const DIG_DECOR_CAP = 24;

/** A waiting dig spot, or null when the saved shape is unusable. */
function validDigSpot(raw: unknown): DigSpot | null {
  if (!isRecord(raw) || !isRecord(raw.reward)) return null;
  const col = Number(raw.col);
  const row = Number(raw.row);
  const x = Number(raw.x);
  const y = Number(raw.y);
  if (!Number.isInteger(col) || !Number.isInteger(row)
    || Math.abs(col) > 100 || Math.abs(row) > 100
    || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  const kind = raw.reward.kind;
  const id = raw.reward.id;
  if (typeof id !== "string") return null;
  if (kind === "decor" && !digDecorDef(id)) return null;
  if (kind === "seed" && !CROPS[id]) return null;
  if (kind !== "decor" && kind !== "seed") return null;
  return {
    id: typeof raw.id === "string" && raw.id.length <= 64
      ? raw.id : `dig-${col}-${row}`,
    col, row, x, y,
    reward: { kind, id },
    foundDay: typeof raw.foundDay === "string"
      && /^\d{4}-\d{2}-\d{2}$/.test(raw.foundDay)
      ? raw.foundDay : "",
  };
}

/** A waiting mystery packet, or null when the shape is unusable.
 *  Contents must be a known soil plant, so a crafted save can
 *  never plant a pond crop in soil or leak a fake packet. */
function validMysteryPacket(raw: unknown): MysteryPacket | null {
  if (!isRecord(raw)) return null;
  const plantId = raw.plantId;
  if (typeof plantId !== "string" || !CROPS[plantId]
    || CROPS[plantId].special || CROPS[plantId].needs) return null;
  const offeredAt = Number(raw.offeredAt);
  return {
    id: typeof raw.id === "string" && raw.id.length <= 64
      ? raw.id : "mystery-0",
    plantId,
    offeredAt: Number.isFinite(offeredAt) ? offeredAt : 0,
  };
}

/** Fill defaults and drop legacy fields; safe on already-valid state. */
export function normalizeSaveState(state: SaveState): SaveState {
  state.schemaVersion = SAVE_SCHEMA_VERSION;
  state.gardenName = sanitizeGardenName(state.gardenName);
  if (!state.goal || typeof state.goal !== "object") {
    state.goal = { sold: 0, bought: 0, planted: 0, done: false };
  }
  if ((state.goal.tier ?? 0) > 10) {
    state.goal = { sold: 0, bought: 0, planted: 0, tier: 0, done: false };
  }
  state.goal.baseSold = state.goal.baseSold ?? 0;
  state.goal.baseBought = state.goal.baseBought ?? 0;
  state.goal.basePlanted = state.goal.basePlanted ?? 0;
  const seen = new Set<string>();
  state.cells = state.cells.filter((cell) => {
    const key = `${cell.col},${cell.row}`;
    if (seen.has(key)) return false;
    seen.add(key);
    if (cell.dawnBonus) {
      cell.morningFine = true;
      delete cell.dawnBonus;
    }
    return true;
  });
  state.frontier = Math.max(0, state.cells.length - 9);
  delete state.timePreview;
  state.lastCrop = state.lastCrop && CROPS[state.lastCrop]
    ? state.lastCrop : "ichigo";
  state.currentSeed = state.currentSeed && CROPS[state.currentSeed]
    ? state.currentSeed : state.lastCrop;
  // Known fields are coerced to their declared shapes: a crafted
  // import (favs as a string, cam.z as NaN, giftSeeds as an array)
  // must load as a playable garden, never crash a later reader.
  // Unknown fields still round-trip untouched.
  state.packets = Math.max(0, Math.floor(finiteOr(state.packets, 0)));
  state.giftSeeds = numberRecord(state.giftSeeds);
  // Bee Pollen keepsakes (PR-181): old saves default empty; only
  // known plants round-trip, counts clamped like gift seeds.
  state.keepsakeSeeds = Object.fromEntries(
    Object.entries(numberRecord(state.keepsakeSeeds))
      .filter(([crop, count]) => CROPS[crop] && count > 0));
  if (typeof state.keepsakeDay !== "string"
    || !/^\d{4}-\d{2}-\d{2}$/.test(state.keepsakeDay)) {
    delete state.keepsakeDay;
  }
  // Dog Sniff Dig (PR-182): old saves default no spot / no digs;
  // a malformed spot is dropped, never a crash, and the garden
  // itself is untouched. Decor only for known ids, finite spots.
  state.digCount = Math.max(0, Math.floor(finiteOr(state.digCount, 0)));
  if (typeof state.lastDigDay !== "string"
    || !/^\d{4}-\d{2}-\d{2}$/.test(state.lastDigDay)) {
    delete state.lastDigDay;
  }
  state.digDecor = (Array.isArray(state.digDecor) ? state.digDecor : [])
    .filter((item) => item && digDecorDef(item.id)
      && Number.isFinite(Number(item.x))
      && Number.isFinite(Number(item.y)))
    .slice(0, DIG_DECOR_CAP)
    .map((item) => ({ id: item.id, x: Number(item.x), y: Number(item.y) }));
  state.digSpot = validDigSpot(state.digSpot);
  // Mystery Seed Postbox (PR-183): old saves default no packet /
  // none planted; a malformed packet is dropped, never a crash.
  // Per-garden by construction: it lives in this garden's save.
  state.mysteryCount = Math.max(0,
    Math.floor(finiteOr(state.mysteryCount, 0)));
  state.mysteryPacket = validMysteryPacket(state.mysteryPacket);
  if (!Number.isFinite(Number(state.mysteryLastPlantedAt))
    || Number(state.mysteryLastPlantedAt) <= 0) {
    delete state.mysteryLastPlantedAt;
  } else {
    state.mysteryLastPlantedAt = Number(state.mysteryLastPlantedAt);
  }
  state.giftSeen = stringList(state.giftSeen, 200);
  if (state.pollenSeen !== undefined) {
    state.pollenSeen = stringList(state.pollenSeen, 200);
  }
  state.favs = stringList(state.favs, 200)
    .filter((crop) => CROPS[crop]);
  state.recent = stringList(state.recent, 12)
    .filter((crop) => CROPS[crop]);
  state.soldDay = typeof state.soldDay === "string" ? state.soldDay : "";
  state.soldCount = Math.max(0, Math.floor(finiteOr(state.soldCount, 0)));
  state.soldSpecies = numberRecord(state.soldSpecies);
  state.grownEver = stringList(state.grownEver, 1000)
    .filter((crop) => CROPS[crop]);
  state.goal.sold = Math.max(0, finiteOr(state.goal.sold, 0));
  state.goal.bought = Math.max(0, finiteOr(state.goal.bought, 0));
  state.goal.planted = Math.max(0, finiteOr(state.goal.planted, 0));
  state.goal.done = state.goal.done === true;
  for (const cell of state.cells) {
    // A keepsake variant never counts toward unlocks (PR-181).
    if (cell.crop && !cell.variant && !cell.mystery
      && !state.grownEver.includes(cell.crop)) {
      state.grownEver.push(cell.crop);
    }
  }
  if (state.layout !== "iso-v3" || !isRecord(state.cam)
    || !Number.isFinite(state.cam.x)
    || !Number.isFinite(state.cam.y)
    || !Number.isFinite(state.cam.z)) {
    state.layout = "iso-v3";
    state.cam = { x: 205, y: 480, z: 1 };
  } else {
    state.cam = {
      x: state.cam.x, y: state.cam.y,
      z: Math.max(0.1, Math.min(4, state.cam.z)),
    };
  }
  delete state.proto;
  return state;
}

/** v1 (bloom-sprites-v1) single-garden shape -> current SaveState. */
export function migrateV1Save(raw: unknown): SaveState {
  if (!isRecord(raw) || !Array.isArray(raw.cells)) {
    throw new SaveError("not-a-save", "That is not a Bloom save.");
  }
  const state = freshState();
  state.coins = Number(raw.coins) || state.coins;
  state.frontier = Number(raw.frontier) || 0;
  state.orderFilled = Boolean(raw.orderFilled);
  raw.cells.forEach((cell, index) => {
    if (isRecord(cell) && state.cells[index]) {
      Object.assign(state.cells[index], cell);
    }
  });
  const owned = Array.isArray(raw.owned) ? raw.owned : [];
  for (const entry of owned) {
    if (!isRecord(entry)) continue;
    const frontier = FRONTIER[Number(entry.fi) % FRONTIER.length];
    state.cells.push({
      col: frontier[0],
      row: frontier[1],
      crop: typeof entry.crop === "string" ? entry.crop : null,
      stage: STAGES.includes(entry.stage as Stage)
        ? entry.stage as Stage : "empty",
      ripeAt: Number(entry.ripeAt) || undefined,
    });
  }
  return validateSaveState(state);
}

/** Any historical save shape -> current SaveState, or SaveError. */
export function migrateSaveState(raw: unknown): SaveState {
  return validateSaveState(raw);
}

export function cloneSaveState(state: SaveState): SaveState {
  return JSON.parse(JSON.stringify(state)) as SaveState;
}
