// Game state boundary: deterministic state + reducer-style actions.
// Async effects (timers, rendering, storage) stay outside the reducer.
import type { SaveState } from "../types";
export type { SaveState };
export type GameAction =
  | { type: "plant"; cellIndex: number; crop: string }
  | { type: "water"; cellIndex: number }
  | { type: "harvest"; cellIndex: number }
  | { type: "buyPlot" }
  | { type: "clearPlot"; cellIndex: number };
export type GameReducer = (state: SaveState, action: GameAction) => SaveState;

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { registerProgression, initProgression } from "./progression";
export { registerGameActions, initGameActions } from "./actions";
export { registerBulkActions, initBulkActions } from "./bulk";
export { registerRequests, initRequests } from "./requests";
export { registerPollination, initPollination } from "./pollination";
export { registerDigSpot, initDigSpot } from "./digSpot";
export { registerMysterySeed, initMysterySeed } from "./mysterySeed";
export { registerPets, initPets } from "./pets";
