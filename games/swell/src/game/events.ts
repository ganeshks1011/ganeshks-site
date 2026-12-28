import type { DeathInfo } from "../core";

// Typed events out of the controller. The app translates them
// into sound, persistence and share effects; the controller
// touches no DOM, render or audio.
export type GameEvent =
  | { type: "runStarted" }
  | { type: "gatePassed"; streak: number }
  | { type: "gemCollected"; tier: number }
  | { type: "grazed"; razor: boolean }
  | { type: "targetBeaten" }
  | {
      type: "died";
      death: DeathInfo;
      bestStreakRun: number;
      closestGrazeRun: number | null;
    };
