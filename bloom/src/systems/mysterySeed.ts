// Mystery Seed Postbox (PR-183): pure packet offer, pacing and
// reveal rules. An animal visitor occasionally leaves one
// unlabelled seed packet by the garden sign; planting it is a
// surprise that reveals itself as it grows. No daily claim, no
// streak, no countdown: an unopened packet waits forever.
// Deterministic per garden seed + packet count, and the contents
// are stored in the save at offer time, so reloading can never
// reroll. No DOM, Pixi, storage or clock: `now` and the plant
// pools are injected by the caller.
import type { MysteryPacket, Stage } from "../types";

export type { MysteryPacket };

/** A new packet is paced at least two real days after planting. */
export const MYSTERY_PACING_MS = 2 * 24 * 60 * 60 * 1000;
/** Next-tier plants are weighted so the surprise can delight. */
export const MYSTERY_NEXT_TIER_WEIGHT = 3;

function hashText(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export interface MysteryPlantDef {
  unlock: number;
  needs?: string;
  special?: boolean;
}

export interface MysteryPools {
  /** Soil plants the player has already unlocked. */
  unlockedSoil: string[];
  /** Soil plants at the next unlock tier above the garden size. */
  nextTierSoil: string[];
}

/**
 * Contents pool: unlocked-or-next-tier soil plants only. Pond,
 * paddy and channel plants never appear, so the packet can
 * always go in plain soil; special plants never appear either.
 */
export function mysteryPools(
  crops: Readonly<Record<string, MysteryPlantDef>>,
  plots: number,
  isUnlocked: (key: string) => boolean,
): MysteryPools {
  const soil = Object.keys(crops)
    .filter((key) => !crops[key].special && !crops[key].needs)
    .sort();
  const nextUnlock = soil
    .map((key) => crops[key].unlock)
    .filter((unlock) => unlock > plots)
    .sort((a, b) => a - b)[0];
  return {
    unlockedSoil: soil.filter((key) => isUnlocked(key)),
    nextTierSoil: nextUnlock === undefined ? []
      : soil.filter((key) => crops[key].unlock === nextUnlock),
  };
}

export interface MysteryPlanInput {
  gardenSeed: string;
  /** Packets already planted in this garden. */
  mysteryCount: number;
  pools: MysteryPools;
  now: number;
}

/**
 * Plan the next packet, or null when no soil plant can be
 * offered. Same garden seed + count always plans the same
 * contents; the caller stores the packet, so it cannot reroll.
 */
export function planMysteryPacket(
  input: MysteryPlanInput,
): MysteryPacket | null {
  const weighted = [
    ...input.pools.unlockedSoil,
    ...Array.from({ length: MYSTERY_NEXT_TIER_WEIGHT },
      () => input.pools.nextTierSoil).flat(),
  ];
  if (!weighted.length) return null;
  const hash = hashText(
    `bloom-mystery-${input.gardenSeed}-${input.mysteryCount}`);
  return {
    id: `mystery-${input.mysteryCount}`,
    plantId: weighted[hash % weighted.length],
    offeredAt: input.now,
  };
}

/**
 * May a new packet arrive? At most one waits at a time; the
 * first appears once the player has sold a harvest (the loop is
 * understood), later ones at least two real days after planting
 * the last. A clock moved backwards grants nothing extra, and a
 * waiting packet is never taken away.
 */
export function mysteryPacketDue(input: {
  hasPacket: boolean;
  mysteryCount: number;
  lastPlantedAt: number | undefined;
  soldEver: boolean;
  now: number;
}): boolean {
  if (input.hasPacket) return false;
  if (input.mysteryCount === 0) return input.soldEver;
  if (!input.lastPlantedAt) return true;
  return input.now - input.lastPlantedAt >= MYSTERY_PACING_MS;
}

export type MysteryReveal = "hidden" | "hint" | "known";

/** Reveal stages map to existing crop stages: sprout stays a
 *  generic sprout, young hints (name in the plant sheet), ripe
 *  shows the full identity. */
export function mysteryReveal(stage: Stage): MysteryReveal {
  if (stage === "ripe" || stage === "resting") return "known";
  if (stage === "young") return "hint";
  return "hidden";
}

/** Postbox tap target: at least 44px on screen at any zoom. */
export function postboxHit(
  pos: { x: number; y: number },
  wx: number,
  wy: number,
  zoom: number,
): boolean {
  const rx = Math.max(30, 24 / Math.max(0.1, zoom));
  const ry = Math.max(34, 24 / Math.max(0.1, zoom));
  const ex = (wx - pos.x) / rx;
  const ey = (wy - pos.y + 14) / ry;
  return ex * ex + ey * ey <= 1;
}
