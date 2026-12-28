export { flipPlayer, stepPlayer, scrollSpeed } from "./physics";
export type { PhysicsResult } from "./physics";
export {
  circleHitsRect,
  obstacleTop,
  hitsObstacle,
  passClearance,
  isCloseCall,
  collectsOrb,
} from "./collision";
export { planSpawn } from "./spawning";
export type { SpawnInput, SpawnPlan } from "./spawning";
export {
  emptyStreak,
  applyBonus,
  tickStreak,
  streakFraction,
  paletteIndexForScore,
  milestoneForScore,
} from "./scoring";
export type { StreakState, StreakTick } from "./scoring";
