// Shared Bloom types. The save shape is a compatibility contract:
// never rename/remove fields without a migration (see AGENTS.md).

export type CellType = "soil" | "pond" | "paddy" | "irrigation";
export type Stage = "empty" | "sprout" | "young" | "ripe" | "resting";

export interface Cell {
  col: number;
  row: number;
  crop: string | null;
  stage: Stage;
  type?: CellType;
  watered?: boolean;
  plantedAt?: number;
  ripeAt?: number;
  ripeSince?: number;
  harvestsDone?: number;
  pest?: string;
  freshUntil?: number;
  [key: string]: unknown;
}

export interface CropDef {
  key: string;
  name: string;
  family: string;
  form: string;
  colour: number;
  cond: string;
  sprite: string;
  seed: number;
  sell: number;
  grow: number;
  unlock: number;
  needs?: string;
  harvests?: number;
  [key: string]: unknown;
}

export interface Camera {
  x: number;
  y: number;
  z: number;
}

export interface SaveState {
  coins: number;
  cells: Cell[];
  cam: Camera;
  gardenName?: string;
  currentSeed?: string;
  [key: string]: unknown;
}
