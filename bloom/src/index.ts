// Public boundary for Bloom's typed modules. Import from here,
// never reach into module internals (see AGENTS.md).
export {
  ISO,
  CROP_BASE_Y,
  gridPoint,
  cellPoly,
  cellCentre,
} from "./geometry";
export type { CellCoord, Point } from "./geometry";
export type {
  Cell,
  CellType,
  Stage,
  CropDef,
  Camera,
  SaveState,
} from "./types";
