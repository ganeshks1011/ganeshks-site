import type { Heading, TurnTier, Vec } from "../core";

// Typed game events. Turn tier is internal feedback only (ring
// size, surge, sound); it is never rendered as a label.
export type GameEvent =
  | { type: "started" }
  | { type: "turn"; tier: TurnTier; at: Vec; heading: Heading }
  | { type: "star"; at: Vec; points: number; corner: boolean }
  | { type: "graze"; at: Vec; side: number }
  | { type: "portal"; at: Vec }
  | { type: "levelUp"; level: number }
  | { type: "distanceMilestone"; metres: number; themeIndex: number }
  | { type: "fell"; at: Vec }
  | { type: "finished" };

export type GameEventListener = (event: GameEvent) => void;
