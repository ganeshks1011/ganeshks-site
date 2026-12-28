// Dog Sniff Dig (PR-182): pure spot placement, pacing and reward
// planning. The resident dog sometimes sniffs out one spot marked
// by pawprints on the grass edge; tapping it, the boy digs up a
// small decoration or a free seed of an already-unlocked plant.
// The spot waits patiently: no timer, no expiry, no missing-day
// loss. Deterministic per garden seed + dig count, so reloading
// never rerolls a waiting spot. No DOM, Pixi, storage or clock:
// `now`, cells and unlocked seeds are injected by the caller.
import { cellCentre } from "../geometry";
import type { Cell, DigDecorItem, DigReward, DigSpot } from "../types";

export type { DigDecorItem, DigReward, DigSpot };
export type DigRewardKind = DigReward["kind"];

export interface DigDecorDef {
  id: string;
  /** Existing hand-drawn decor sprite name. */
  sprite: string;
  width: number;
  /** Tint so a dug reward reads distinct from ambient scenery. */
  tint?: number;
  /** Player copy, e.g. "Found a little lantern". */
  label: string;
}

/** Small decorations the dog can dig up, one of each per garden. */
export const DIG_DECOR: readonly DigDecorDef[] = [
  { id: "little-lantern", sprite: "lantern", width: 28,
    label: "a little lantern" },
  { id: "flower-patch", sprite: "flowers", width: 44,
    label: "a flower patch" },
  { id: "pebble-pile", sprite: "stones", width: 50, tint: 0xffe2b8,
    label: "a pebble pile" },
  { id: "round-bush", sprite: "bush", width: 50, tint: 0xffc9dc,
    label: "a round bush" },
];

export const SPOT_EDGE_OFFSET_PX = 18;

export function digDecorDef(id: string): DigDecorDef | null {
  return DIG_DECOR.find((def) => def.id === id) ?? null;
}

/** Local calendar day key; pacing is a real-day pace. */
export function digDayKey(now: number): string {
  const date = new Date(now);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function hashText(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export interface DigCandidate { col: number; row: number }

/**
 * Grass cells the dog may dig in: edge-adjacent to an owned plot,
 * never owned, never the BUY frontier cell, and never beside a
 * pond/paddy plot (the boy must not dig in the water's edge).
 * Front (south) edges first so the pawprints sit where the
 * player already looks. Sorted, so placement is deterministic.
 */
export function digCandidates(
  cells: readonly Cell[],
  frontier: DigCandidate | null,
): DigCandidate[] {
  const owned = new Map(cells.map((c) => [`${c.col},${c.row}`, c]));
  const found = new Map<string, DigCandidate>();
  for (const cell of cells) {
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const col = cell.col + dc;
      const row = cell.row + dr;
      const key = `${col},${row}`;
      if (owned.has(key) || found.has(key)) continue;
      if (frontier && frontier.col === col && frontier.row === row) continue;
      const wetNeighbour = [[1, 0], [-1, 0], [0, 1], [0, -1]]
        .some(([wc, wr]) => {
          const near = owned.get(`${col + wc},${row + wr}`);
          return near?.type === "pond" || near?.type === "paddy";
        });
      if (wetNeighbour) continue;
      found.set(key, { col, row });
    }
  }
  return [...found.values()].sort((a, b) =>
    (b.col + b.row) - (a.col + a.row) || a.col - b.col || a.row - b.row);
}

/** Sign footprints the spot must clear: signs outrank the dig
 *  tap, so a spot under a sign could never be dug. Points are
 *  sign centres in world px, injected by the caller. */
export type DigBlockedPoint = readonly [number, number];
const SIGN_CLEAR_X = 118;
const SIGN_CLEAR_TOP = 78;
const SIGN_CLEAR_BOTTOM = 58;

export function digClearOfSigns(
  x: number,
  y: number,
  blocked: readonly DigBlockedPoint[],
): boolean {
  return blocked.every(([bx, by]) =>
    Math.abs(x - bx) > SIGN_CLEAR_X ||
    y < by - SIGN_CLEAR_TOP || y > by + SIGN_CLEAR_BOTTOM);
}

/** True while the spot still sits on free grass (not bought over
 *  and not covered by a sign that moved onto it). */
export function digSpotStillValid(
  spot: DigSpot,
  cells: readonly Cell[],
  frontier: DigCandidate | null,
  blocked: readonly DigBlockedPoint[] = [],
): boolean {
  return digClearOfSigns(spot.x, spot.y, blocked) &&
    digCandidates(cells, frontier)
      .some((c) => c.col === spot.col && c.row === spot.row);
}

export interface DigPlanInput {
  cells: readonly Cell[];
  frontier: DigCandidate | null;
  /** Plant keys already unlocked; seeds never shortcut a lock. */
  unlockedSeeds: readonly string[];
  ownedDecorIds: readonly string[];
  digCount: number;
  gardenSeed: string;
  now: number;
  /** Sign centres the spot must not sit under. */
  blockedPoints?: readonly DigBlockedPoint[];
}

/**
 * Plan the next spot, or null when there is no free grass edge.
 * Reward alternates by hash between an unowned decoration and a
 * free unlocked seed; when every decoration is owned (or no seed
 * is unlocked) it falls back to the other kind. Never coins.
 */
export function planDigSpot(input: DigPlanInput): DigSpot | null {
  const blocked = input.blockedPoints ?? [];
  const candidates = digCandidates(input.cells, input.frontier)
    .filter((c) => {
      const [cx, cy] = cellCentre(c);
      return digClearOfSigns(cx, cy, blocked);
    });
  if (!candidates.length) return null;
  const hash = hashText(
    `bloom-dig-${input.gardenSeed}-${input.digCount}`);
  // Front band only (south edges, where the player looks and the
  // mound is never half off-screen); hash picks within the band.
  const maxSum = candidates[0].col + candidates[0].row;
  const front = candidates.filter(
    (c) => c.col + c.row >= maxSum - 1);
  const cell = front[hash % front.length];
  const [cx, cy] = cellCentre(cell);
  // Nudge off the plot edge onto open grass so the mound never
  // sits brown-on-brown against a soil tile (reviewer P0).
  const centroid = input.cells.reduce(
    (acc, c) => { const [px, py] = cellCentre(c);
      return [acc[0] + px / input.cells.length,
        acc[1] + py / input.cells.length] as [number, number]; },
    [0, 0] as [number, number]);
  const dx = cx - centroid[0], dy = cy - centroid[1];
  const len = Math.hypot(dx, dy) || 1;
  const x = cx + dx / len * SPOT_EDGE_OFFSET_PX;
  const y = cy + dy / len * SPOT_EDGE_OFFSET_PX;
  const freeDecor = DIG_DECOR.filter(
    (def) => !input.ownedDecorIds.includes(def.id));
  const seeds = [...input.unlockedSeeds].sort();
  const wantDecor = (hash >>> 8) % 2 === 0;
  let reward: DigReward;
  if ((wantDecor && freeDecor.length) || !seeds.length) {
    if (!freeDecor.length) return null;
    reward = { kind: "decor",
      id: freeDecor[(hash >>> 16) % freeDecor.length].id };
  } else {
    reward = { kind: "seed", id: seeds[(hash >>> 16) % seeds.length] };
  }
  return {
    id: `dig-${input.digCount}-${cell.col}-${cell.row}`,
    col: cell.col, row: cell.row, x, y, reward,
    foundDay: digDayKey(input.now),
  };
}

/**
 * May a new spot appear? At most one waits at a time; the first
 * appears once the player has sold a harvest (the loop is
 * understood), later ones at least one real day after the last
 * dig. A clock moved backwards grants nothing extra, and a
 * waiting spot is never taken away.
 */
export function digSpotDue(input: {
  hasSpot: boolean;
  digCount: number;
  lastDigDay: string | undefined;
  soldEver: boolean;
  now: number;
}): boolean {
  if (input.hasSpot) return false;
  if (input.digCount === 0) return input.soldEver;
  if (!input.lastDigDay) return true;
  return input.lastDigDay < digDayKey(input.now);
}

/** Tap target: at least 44px on screen at any zoom (PR-075). */
export function digSpotHit(
  spot: Pick<DigSpot, "x" | "y">,
  wx: number,
  wy: number,
  zoom: number,
): boolean {
  const rx = Math.max(34, 24 / Math.max(0.1, zoom));
  const ry = Math.max(26, 22 / Math.max(0.1, zoom));
  const ex = (wx - spot.x) / rx;
  const ey = (wy - spot.y) / ry;
  return ex * ex + ey * ey <= 1;
}
