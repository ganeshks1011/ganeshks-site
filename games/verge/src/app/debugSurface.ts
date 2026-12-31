import { BUILD_TAG } from "../config";
import type { VergeApp } from "./bootstrap";

// Test and screenshot surface, only installed behind ?dev=1 so
// the player build carries no cheat hooks. E2E drives the real
// UI for flow and uses this only to place deterministic scenes.
export interface VergeDebug {
  build: string;
  snapshot(): {
    phase: string;
    mode: string;
    level: number;
    difficultyLevel: number;
    seed: string;
    beatScore: number | null;
    fallTurnFlag: number | null;
    score: number;
    turns: number;
    heading: string;
    ball: { u: number; v: number };
    segmentIndex: number;
    best: number;
    unlockedLevel: number;
    gamesPlayed: number;
    stars: number;
    speed: number;
    coyoteProgress: number;
    distanceMetres: number;
    seenHint: boolean;
    seenModifiers: string[];
    autoplay: boolean;
    riderPose: string;
    riderTexturePose: string | null;
  };
  forceFinish(): void;
  forceFall(): void;
  setFallFrozen(frozen: boolean): void;
  placeAtCorner(offsetTiles: number): void;
  coyoteRescue(): { tipped: boolean; phase: string };
  setLane(lane: number): void;
  tap(): void;
  addScore(points: number): void;
  setDistanceMetres(metres: number): void;
  perf(): {
    fps: number; frameMs: number; drawCalls: number;
    triangles: number; pixelRatio: number; tier: string;
    auto: boolean;
  } | null;
  setPerfTier(tier: "cinematic" | "balanced" | "fast"): void;
  setHeroYaw(degrees: number | null): void;
  camera(): {
    heroXPct: number; heroYPct: number;
    camYawDeg: number; camLateral: number;
  } | null;
}

declare global {
  interface Window {
    __verge?: VergeDebug;
    __vergeBuild?: string;
  }
}

export function installDebugSurface(app: VergeApp): void {
  window.__vergeBuild = BUILD_TAG;
  if (!new URLSearchParams(window.location.search).has("dev")) return;
  const { game, save, renderer } = app;
  window.__verge = {
    build: BUILD_TAG,
    snapshot: () => {
      const snapshot = game.snapshot();
      return {
        phase: snapshot.phase,
        mode: snapshot.mode,
        level: snapshot.level,
        difficultyLevel: snapshot.difficultyLevel,
        seed: snapshot.seed,
        beatScore: snapshot.beatScore,
        fallTurnFlag: snapshot.fallTurnFlag,
        score: snapshot.score,
        turns: snapshot.turns,
        heading: snapshot.heading,
        ball: snapshot.ball,
        segmentIndex: snapshot.segmentIndex,
        best: save.snapshot.best[snapshot.mode],
        unlockedLevel: save.snapshot.unlockedLevel,
        gamesPlayed: save.snapshot.gamesPlayed,
        stars: snapshot.stars,
        speed: snapshot.speed,
        coyoteProgress: snapshot.coyoteProgress,
        distanceMetres: snapshot.distanceMetres,
        seenHint: save.snapshot.seenHint,
        seenModifiers: [...save.snapshot.seenModifiers],
        autoplay: app.autoplayOn(),
        riderPose: renderer.debugPose().pose,
        riderTexturePose: renderer.debugPose().texturePose,
      };
    },
    forceFinish: () => game.devForceFinish(),
    forceFall: () => game.devForceFall(),
    setFallFrozen: (frozen) => game.devSetFallFrozen(frozen),
    placeAtCorner: (offsetTiles) => game.devPlaceAtCorner(offsetTiles),
    coyoteRescue: () => game.devCoyoteRescue(),
    setLane: (lane) => game.devSetLane(lane),
    tap: () => game.tap(),
    addScore: (points) => game.devAddStarPoints(points),
    setDistanceMetres: (metres) => game.devSetDistanceMetres(metres),
    perf: () => renderer.perfInfo(),
    setPerfTier: (tier) => renderer.setPerfTier(tier),
    camera: () => renderer.debugCamera(),
    setHeroYaw: (degrees) => renderer.setHeroYawOverride(
      degrees === null ? null : degrees * Math.PI / 180),
  };
}
