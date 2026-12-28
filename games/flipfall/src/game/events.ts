// Events the controller emits; app/ translates them into audio,
// effects and HUD updates. The controller never touches those.
export type GameEvent =
  | { type: "flip"; x: number; y: number }
  | { type: "land"; x: number; y: number; gravity: -1 | 1 }
  | { type: "score"; score: number }
  | { type: "orb"; x: number; y: number; streak: number }
  | { type: "closeCall"; x: number; y: number; streak: number }
  | { type: "milestone"; text: string }
  | { type: "palette"; index: number }
  | { type: "streakExpired" }
  | { type: "die"; x: number; y: number; score: number };
