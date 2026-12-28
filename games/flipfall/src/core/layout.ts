import { TUNING } from "../config";
import type { Layout } from "./types";
import { clamp } from "./math";

// Playfield is a capped column: full-bleed on phones, an intentional
// arcade column on desktop instead of a stretched mobile layout.
export const MAX_PLAY_WIDTH = 640;
const SCALE_REFERENCE = 430;
const SCALE_MIN = 0.72;
const SCALE_MAX = 1.25;
const CEIL_RATIO = 0.17; // leaves room for HUD + score + streak pill
const CEIL_MIN = 104;
const CEIL_MAX = 168;
const FLOOR_RATIO = 0.07;
const FLOOR_MIN = 48;
const FLOOR_MAX = 72;
const PLAYER_X_RATIO = 0.28;
const PLAYER_X_MIN = 84;

export function computeLayout(width: number, height: number): Layout {
  const playWidth = Math.min(width, MAX_PLAY_WIDTH);
  const left = (width - playWidth) / 2;
  const scale = clamp(
    Math.min(playWidth, height) / SCALE_REFERENCE,
    SCALE_MIN,
    SCALE_MAX,
  );
  const ceilY = clamp(height * CEIL_RATIO, CEIL_MIN, CEIL_MAX);
  const floorY = height - clamp(height * FLOOR_RATIO, FLOOR_MIN, FLOOR_MAX);
  return {
    width,
    height,
    left,
    right: left + playWidth,
    playWidth,
    ceilY,
    floorY,
    playHeight: floorY - ceilY,
    playerX: left + Math.max(PLAYER_X_MIN, playWidth * PLAYER_X_RATIO),
    playerRadius: TUNING.playerRadius * scale,
    scale,
  };
}
