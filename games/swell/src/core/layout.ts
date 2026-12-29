import { clamp } from "./math";
import type { Layout } from "./types";

// Viewport-derived geometry, same formulas as the original game.
export function computeLayout(wIn: number, h: number): Layout {
  // Desktop letterbox: portrait column centred on wide screens.
  const w = wIn > h * 0.75 ? Math.min(wIn, Math.round(h * 0.55)) : wIn;
  return {
    w,
    h,
    unit: h / 700,
    radiusScale: clamp(Math.min(w, h) / 420, 0.8, 1.15),
    orbX: w * 0.32,
  };
}

// Canvas is full-bleed; keep HUD clear of notches with a modest
// inset in portrait.
export function safeTopInset(layout: Layout): number {
  return layout.h > layout.w ? 48 : 0;
}
