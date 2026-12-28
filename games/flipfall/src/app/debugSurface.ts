import { BUILD_TAG } from "../config";
import type { BlockSide } from "../core";
import type { FlipfallApp } from "./bootstrap";

// Test/screenshot surface, only installed behind ?dev=1 so the
// player build carries no cheat hooks. E2E drives the real UI
// for flow and uses this only to place deterministic scenes.
export interface FlipfallDebug {
  build: string;
  snapshot(): {
    phase: string;
    score: number;
    best: number;
    games: number;
    muted: boolean;
    gravity: number;
    obstacles: number;
    orbs: number;
  };
  start(): void;
  flip(): void;
  pause(): void;
  resume(): void;
  setScore(score: number): void;
  placeObstacle(offsetX: number, side: BlockSide, heightRatio: number): void;
  placeOrbArc(offsetX: number, yRatio: number): void;
  kill(): void;
  setStreak(count: number): void;
}

declare global {
  interface Window {
    __flipfall?: FlipfallDebug;
    __flipfallBuild?: string;
  }
}

export function installDebugSurface(app: FlipfallApp): void {
  window.__flipfallBuild = BUILD_TAG;
  if (!new URLSearchParams(window.location.search).has("dev")) return;
  const { game, save } = app.context;
  window.__flipfall = {
    build: BUILD_TAG,
    snapshot: () => ({
      phase: game.phase,
      score: game.snapshot.score,
      best: save.snapshot.best,
      games: save.snapshot.games,
      muted: save.snapshot.muted,
      gravity: game.snapshot.player.gravity,
      obstacles: game.snapshot.obstacles.length,
      orbs: game.snapshot.orbs.length,
    }),
    start: () => app.debugStart(),
    flip: () => void game.flip(),
    pause: () => void game.pause(),
    resume: () => void game.resume(),
    setScore: (score) => game.devSetScore(score),
    placeObstacle: (offsetX, side, heightRatio) =>
      game.devPlaceObstacle(offsetX, side, heightRatio),
    placeOrbArc: (offsetX, yRatio) => game.devPlaceOrbArc(offsetX, yRatio),
    kill: () => app.debugKill(),
    setStreak: (count) => game.devSetStreak(count),
  };
}
