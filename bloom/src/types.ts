// Shared Bloom types. The save shape is a compatibility contract:
// never rename/remove fields without a migration (see AGENTS.md).

export type CellType = "soil" | "pond" | "paddy" | "irrigation";
export type Stage = "empty" | "sprout" | "young" | "ripe" | "resting";
export type PlantFamily = "flower" | "veg" | "fruit" | "herb" | "tree" | "water" | "grain" | "legume";
export type PlantCondition = "pollinator" | "season" | "shade" | "moist" | "sun" | "spacing" | "nitrogen" | "companion" | "rotation" | "soilchem";

export interface Cell {
  col: number; row: number; crop: string | null; stage: Stage;
  type?: CellType; watered?: boolean; wateredAt?: number;
  plantedAt?: number; ripeAt?: number; ripeSince?: number;
  harvestsLeft?: number; harvestsUsed?: number; pest?: string;
  pestSince?: number; nibble?: number; nibbled?: boolean;
  freshUntil?: number; morningFine?: boolean; dawnBonus?: boolean;
  compBonus?: number;
  /** Keepsake colour-variant plant (PR-181). */
  variant?: boolean;
  /** Mystery packet crop (PR-183): identity hidden until young. */
  mystery?: boolean;
  [key: string]: unknown;
}

/** Dog Sniff Dig reward (PR-182): decoration or free seed. */
export interface DigReward { kind: "decor" | "seed"; id: string }
/** Waiting dig spot on grass beside the garden; never expires. */
export interface DigSpot {
  id: string; col: number; row: number; x: number; y: number;
  reward: DigReward; foundDay: string;
}
/** Unlabelled seed packet waiting in the postbox (PR-183).
 *  Contents are stored at offer time, so reload cannot reroll. */
export interface MysteryPacket {
  id: string; plantId: string; offeredAt: number;
}
/** Decoration dug up and placed in the field decor layer. */
export interface DigDecorItem { id: string; x: number; y: number }

export interface CropDef {
  name: string; cost: number; sell: number; sprite: string;
  time: string; grow: number; unlock: number; family: PlantFamily;
  form?: string; colour?: number; cond?: PlantCondition; science?: string;
  needs?: CellType; tint?: number; special?: boolean; extra?: number;
  dayFlower?: number; shade?: number; ph?: number; cure?: number;
  nitrogen?: number; morning?: number; tall?: number;
  harvests?: number; perennial?: number; regrowFrac?: number;
  companions?: string[];
}
export type PlantDef = CropDef;

export interface Camera { x: number; y: number; z: number }
export interface GoalState {
  sold: number; bought: number; planted: number; tier?: number;
  done: boolean; baseSold?: number; baseBought?: number; basePlanted?: number;
}
/**
 * Persisted garden state. Schema version + validation + migrations
 * live in save/schema.ts; storage only via save/repository.ts.
 * Unknown legacy fields are preserved (index signature) so old saves
 * round-trip, but every field the game reads is declared here.
 */
export interface SaveState {
  schemaVersion?: number;
  coins: number; cells: Cell[]; cam: Camera; gardenName?: string;
  currentSeed?: string; lastCrop?: string; grownEver?: string[];
  grandfathered?: string[]; goal: GoalState;
  frontier: number; layout?: string; orderFilled?: boolean;
  proto?: boolean; soldDay: string; soldCount: number;
  soldSpecies: Record<string, number>;
  animalFriends?: Partial<Record<string, {
    met?: number; friend?: number; grandfathered?: number;
    curiousSeen?: number; visits?: number;
    petName?: string; hearts?: number; fedDay?: string;
    following?: number; pettedAt?: number;
  }>>;
  favs: string[]; recent: string[]; packets: number;
  giftSeeds: Record<string, number>; giftSeen: string[];
  /** Bee Pollen keepsake seeds per parent plant (PR-181). */
  keepsakeSeeds?: Record<string, number>;
  /** Local day of the last keepsake grant; daily cap. */
  keepsakeDay?: string;
  /** Dog Sniff Dig waiting spot (PR-182); null/absent = none. */
  digSpot?: DigSpot | null;
  /** Completed digs; drives deterministic placement + pacing. */
  digCount?: number;
  /** Local day of the last dig; next spot is a real day later. */
  lastDigDay?: string;
  /** Decorations dug up, placed in the field decor layer. */
  digDecor?: DigDecorItem[];
  /** Mystery packet waiting in the postbox (PR-183); null = none. */
  mysteryPacket?: MysteryPacket | null;
  /** Mystery packets planted; drives determinism + pacing. */
  mysteryCount?: number;
  /** When the last mystery packet was planted (ms epoch). */
  mysteryLastPlantedAt?: number;
  pollenSeen?: string[]; pollenFlowers?: number;
  milestoneV1?: number; a2hsShown?: number; firstCross?: number;
  catalogueSeen?: unknown; dailyDone?: unknown; fishDay?: string;
  lowCoinToasted?: unknown; ordersDone?: number;
  requestIndex?: number; requestNote?: string;
  requestReadyNoted?: number; requestsDone?: number;
  ripeNoteAt?: number; seasonPreview?: string | null;
  /** Guided first minute: 0 = not yet, 1 = done/skipped. Absent
   *  on pre-guide saves, which therefore never see it. */
  guideDone?: number;
  timePreview?: unknown; tomorrowShown?: string;
  [key: string]: unknown;
}
