import type { Heading, TurnTier, Vec } from "../core";

// Typed game events. vs4: Perfect/Graze carry their streak
// bonus so the floater can name the points it just paid.
export type GameEvent =
  | { type: "started" }
  | { type: "turn"; tier: TurnTier; at: Vec; heading: Heading;
      bonus: number; streak: number }
  | { type: "star"; at: Vec; points: number; corner: boolean }
  | { type: "graze"; at: Vec; side: number;
      bonus: number; streak: number }
  | { type: "portal"; at: Vec }
  | { type: "levelUp"; level: number }
  | { type: "distanceMilestone"; metres: number; themeIndex: number }
  | { type: "fell"; at: Vec }
  | { type: "finished" };

export type GameEventListener = (event: GameEvent) => void;
