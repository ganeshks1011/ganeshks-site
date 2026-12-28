import type { TurnTier, Vec } from "../core";

export type GameEvent =
  | { type: "started" }
  | { type: "turn"; tier: TurnTier; multiplier: number; at: Vec }
  | { type: "spark"; at: Vec; points: number }
  | { type: "graze"; at: Vec }
  | { type: "portal"; at: Vec }
  | { type: "levelUp"; level: number }
  | { type: "fell"; at: Vec }
  | { type: "finished" };

export type GameEventListener = (event: GameEvent) => void;
