// Plants catalogue boundary: crop definitions, unlocks, conditions.
// Catalogue data still lives in ../main.ts; move it here as typed data
// (one entry per plant, unique sprite, condition, prices, growth).
import type { CropDef } from "../types";
export type { CropDef };
export type PlantFamily = "flower" | "veg" | "fruit" | "herb" | "tree" | "water" | "grain" | "legume";
