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
  freshUntil?: number; morningFine?: boolean;
  [key: string]: unknown;
}

export interface CropDef {
  name: string; cost: number; sell: number; sprite: string;
  time: string; grow: number; unlock: number; family: PlantFamily;
  form?: string; colour?: number; cond?: PlantCondition; science?: string;
  needs?: CellType; tint?: number; special?: boolean; extra?: number;
  dayFlower?: number; shade?: number; ph?: number; cure?: number;
  nitrogen?: number; morning?: number; tall?: number;
  harvests?: number; perennial?: number; regrowFrac?: number;
}
export type PlantDef = CropDef;

export interface Camera { x: number; y: number; z: number }
export interface SaveState {
  coins: number; cells: Cell[]; cam: Camera; gardenName?: string;
  currentSeed?: string; lastCrop?: string; grownEver?: string[];
  grandfathered?: string[]; goal?: { sold: number; bought: number; planted: number; tier?: number; done: boolean; baseSold?: number; baseBought?: number; basePlanted?: number };
  [key: string]: unknown;
}
