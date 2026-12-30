import { BUILD_TAG } from "../config";
import {
  challengeUrl, shareCardDataUrl, shareText,
} from "../ui/share";
import type { VergeApp } from "./bootstrap";
import type { SpriteContactDebug } from "../systems";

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
    bonusPoints: number;
    perfectStreak: number;
    speed: number;
    coyoteProgress: number;
    distanceMetres: number;
    seenHint: boolean;
    seenModifiers: string[];
    riderPose: string;
    riderTexturePose: string | null;
  };
  forceFinish(): void;
  forceFall(): void;
  placeAtCorner(offsetTiles: number): void;
  placeAtSegment(index: number, alongTiles?: number): void;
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
  camera(): {
    heroXPct: number; heroYPct: number;
    camYawDeg: number; camLateral: number;
  } | null;
  freezeTurnArc(t01: number): void;
  resumeTurnArc(): void;
  turn(): {
    turnT: number; turnPose: string; turnOpacity: number;
    riderXPct: number; riderYPct: number;
    bankDeg: number; rideOpacity: number;
    floaterCount: number; floaterTexts: string[];
    contact: SpriteContactDebug;
    glyphs: Array<{
      modifier: string; segmentIndex: number; lane: number;
      xPct: number; yPct: number; diameterPx: number;
      opacity: number;
    }>;
  } | null;
  sharePreview(): {
    text: string; url: string; cardDataUrl: string | null;
  } | null;
}

declare global {
  interface Window {
    __vergeSprite?: VergeDebug;
    __vergeSpriteBuild?: string;
  }
}

export function installDebugSurface(app: VergeApp): void {
  window.__vergeSpriteBuild = BUILD_TAG;
  if (!new URLSearchParams(window.location.search).has("dev")) return;
  const { game, save, renderer } = app;
  window.__vergeSprite = {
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
        bonusPoints: snapshot.bonusPoints,
        perfectStreak: snapshot.perfectStreak,
        speed: snapshot.speed,
        coyoteProgress: snapshot.coyoteProgress,
        distanceMetres: snapshot.distanceMetres,
        seenHint: save.snapshot.seenHint,
        seenModifiers: [...save.snapshot.seenModifiers],
        riderPose: renderer.debugPose().pose,
        riderTexturePose: renderer.debugPose().texturePose,
      };
    },
    forceFinish: () => game.devForceFinish(),
    forceFall: () => game.devForceFall(),
    placeAtCorner: (offsetTiles) => game.devPlaceAtCorner(offsetTiles),
    placeAtSegment: (index, along) =>
      game.devPlaceAtSegment(index, along),
    coyoteRescue: () => game.devCoyoteRescue(),
    setLane: (lane) => game.devSetLane(lane),
    tap: () => game.tap(),
    addScore: (points) => game.devAddStarPoints(points),
    setDistanceMetres: (metres) => game.devSetDistanceMetres(metres),
    perf: () => renderer.perfInfo(),
    setPerfTier: (tier) => renderer.setPerfTier(tier),
    camera: () => renderer.debugCamera(),
    freezeTurnArc: (t01) => {
      game.pause();
      renderer.freezeTurnArc(t01);
    },
    resumeTurnArc: () => {
      renderer.resumeTurnArc();
      game.resume();
    },
    turn: () => renderer.debugTurn(),
    sharePreview: () => {
      const result = game.snapshot().result;
      if (!result) return null;
      return {
        text: shareText(game.currentRequest, result),
        url: challengeUrl(game.currentRequest, result),
        cardDataUrl: shareCardDataUrl(
          game.currentRequest, result),
      };
    },
  };
}
