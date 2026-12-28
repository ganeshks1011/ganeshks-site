// Bee Pollen (PR-181): pure pollination planning. Bees carry
// coloured pollen between two ripe blooms and can leave one
// colour-variant keepsake seed of a parent plant per real day.
// Deterministic per garden + day: reloading never rerolls the
// offer, and a clock moved backwards grants nothing extra.
// No DOM, Pixi, storage or clock: `now` and the garden seed are
// injected by the caller.
import type { Cell, CropDef } from "../types";

export interface PollinationEvent {
  from: Cell;
  to: Cell;
  /** Parent plant the keepsake seed grows as (colour variant). */
  variantOf: string;
  /** Pollen colour carried from the other bloom. */
  pollenColour: number;
  /** Local day key (YYYY-MM-DD) this offer belongs to. */
  day: string;
}

export interface BeeFlight {
  event: PollinationEvent;
  startedAt: number;
  durationMs: number;
}

type Catalogue = Record<string, Pick<CropDef, "family" | "colour" | "special">>;

/** Local calendar day key; the daily cap is a real-day cap. */
export function pollinationDayKey(now: number): string {
  const date = new Date(now);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Ripe flower-family blooms a bee can visit. */
export function liveBlooms(cells: readonly Cell[], catalogue: Catalogue): Cell[] {
  return cells.filter((cell) =>
    cell.stage === "ripe" && !!cell.crop &&
    catalogue[cell.crop]?.family === "flower" &&
    !catalogue[cell.crop]?.special);
}

function hashText(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Plan today's bee visit, or null. Null when: a keepsake was
 * already granted today (or the clock moved backwards past the
 * last grant), or fewer than two different blooms are ripe.
 * Same garden seed + same day + same blooms => same offer.
 */
export function planPollination(
  cells: readonly Cell[],
  catalogue: Catalogue,
  now: number,
  lastGrantDay: string | undefined,
  gardenSeed: string,
): PollinationEvent | null {
  const day = pollinationDayKey(now);
  if (lastGrantDay && lastGrantDay >= day) return null;
  const blooms = liveBlooms(cells, catalogue);
  const kinds = [...new Set(blooms.map((cell) => cell.crop as string))].sort();
  if (kinds.length < 2) return null;
  const hash = hashText(`bloom-pollen-${gardenSeed}-${day}`);
  const fromKind = kinds[hash % kinds.length];
  const others = kinds.filter((kind) => kind !== fromKind);
  const toKind = others[(hash >>> 8) % others.length];
  const from = blooms.find((cell) => cell.crop === fromKind) as Cell;
  const to = blooms.find((cell) => cell.crop === toKind) as Cell;
  // Pollen colour is always the source bloom's; the keepsake is
  // a variant of the destination parent, so the colour story
  // reads in flight: source colour carried to the other bloom.
  return {
    from, to, variantOf: toKind,
    pollenColour: catalogue[fromKind]?.colour ?? 0xf8b500,
    day,
  };
}

/** Flight progress point: arc between blooms with a hover at each
 *  end. Pure geometry; the view owns drawing. */
export function beeFlightPoint(
  from: readonly [number, number],
  to: readonly [number, number],
  progress: number,
  reducedMotion: boolean,
): { x: number; y: number; alpha: number; facing: -1 | 1 } {
  const facing: -1 | 1 = to[0] >= from[0] ? 1 : -1;
  const k = Math.max(0, Math.min(1, progress));
  if (reducedMotion) {
    // No looping flight: fade out at one bloom, in at the other.
    const atTo = k >= 0.5;
    const local = atTo ? (k - 0.5) * 2 : k * 2;
    const point = atTo ? to : from;
    return {
      x: point[0], y: point[1] - 58,
      alpha: atTo ? Math.min(1, local * 2) : Math.min(1, (1 - local) * 2),
      facing,
    };
  }
  // Hover (0-0.2), arc across (0.2-0.8), hover (0.8-1).
  const travel = Math.max(0, Math.min(1, (k - 0.2) / 0.6));
  const eased = travel * travel * (3 - 2 * travel);
  const arc = Math.sin(eased * Math.PI) * 34;
  const bob = Math.sin(k * Math.PI * 10) * 3;
  return {
    x: from[0] + (to[0] - from[0]) * eased,
    y: from[1] + (to[1] - from[1]) * eased - 58 - arc + bob,
    alpha: 1,
    facing,
  };
}

/** Palette shift for a keepsake variant: parent colour warmed
 *  toward gold-pink so the variant reads as its own plant while
 *  keeping the parent silhouette. */
export function variantTint(parentColour: number): number {
  const mix = (channel: number, target: number) =>
    Math.round(channel + (target - channel) * 0.45);
  const r = mix((parentColour >> 16) & 0xff, 0xf8);
  const g = mix((parentColour >> 8) & 0xff, 0xb5);
  const b = mix(parentColour & 0xff, 0xd0);
  return (r << 16) | (g << 8) | b;
}

/** Total keepsake seeds waiting, across all parents. */
export function keepsakeTotal(
  keepsakeSeeds: Record<string, number> | undefined,
): number {
  if (!keepsakeSeeds) return 0;
  return Object.values(keepsakeSeeds)
    .reduce((sum, count) => sum + Math.max(0, Math.floor(count) || 0), 0);
}
