import { BUILD_TAG } from "../config";
import type { SwellApp } from "./bootstrap";

// Test/screenshot surface, only installed behind ?dev=1 so the
// player build carries no cheat hooks. E2E drives the real UI
// for flow and uses this only to place deterministic scenes.
export interface SwellDebug {
  build: string;
  snapshot(): {
    phase: string;
    score: number;
    seed: number;
    best: number;
    runs: number;
    dayStreak: number;
    muted: boolean;
    gates: number;
    currentGate: number;
    deathLine: string | null;
  };
  start(): void;
  setScore(score: number): void;
  kill(): void;
}

declare global {
  interface Window {
    __swell?: SwellDebug;
    __swellBuild?: string;
  }
}

export function installDebugSurface(app: SwellApp): void {
  window.__swellBuild = BUILD_TAG;
  if (!new URLSearchParams(window.location.search).has("dev")) return;
  window.__swell = {
    build: BUILD_TAG,
    snapshot: () => {
      const snap = app.context.game.snapshot;
      return {
        phase: snap.phase,
        score: snap.score,
        seed: snap.seed,
        best: app.context.saveState.bestScore,
        runs: app.context.saveState.runs,
        dayStreak: app.context.saveState.dayStreak,
        muted: app.context.synth.muted,
        gates: snap.gates.length,
        currentGate: snap.currentGate,
        deathLine: snap.death?.line ?? null,
      };
    },
    start: () => app.debugStart(),
    setScore: (score) => app.context.game.devSetScore(score),
    kill: () => app.debugKill(),
  };
}
