// Plants catalogue boundary: crop definitions, unlocks, conditions,
// naming and grouping. Pure data + rules, no game state.
export {
  CROPS, COND_TEXT, COND_BONUS, COND_SHORT, COND_FILTER, COND_CLAIM,
  plantSearchText,
  harvestsFor, isPerennial, harvestsLeft, glossOf, displayName,
  cardName, needsText, PLANT_GROUPS, groupOf, groupLabel,
  groupCounts, cropKeysForSheet, validateCatalogue,
} from "./catalog";
export type { PlantGroup } from "./catalog";
export type { CropDef, PlantDef, PlantFamily, PlantCondition } from "../types";
