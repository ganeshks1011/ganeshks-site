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
