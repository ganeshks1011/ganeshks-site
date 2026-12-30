// State boundary: deterministic land/state rules and milestones.
// Rendering and effects read state; only actions mutate it.
export {
  priceFor, EXPANSION, FRONTIER, DEFAULT_GARDEN_NAME, MAX_GARDEN_NAME,
  cleanGardenNameInput, sanitizeGardenName, freshState, LEVEL_TIERS,
  SPECIAL_LAND, cellType, gardenTierForPlots, levelProgressForPlots,
  isBuyableFrontier, nextFrontierCell,
} from "./land";
export { milestoneFor, nextMilestoneFor, MILESTONE_MAJOR } from "./milestones";
export type { Milestone } from "./milestones";
export type { FrontierCell } from "./land";
export type { SaveState, GameAction, GameReducer } from "../game";
