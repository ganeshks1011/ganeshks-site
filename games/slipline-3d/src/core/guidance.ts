// Pure screen-space guidance + mirror framing. No DOM, no renderer.
//
// Iso camera: ortho, offset (1,1,1) in three coords (X = map x east,
// Z = -map y, so camera sits south-east looking north-west). Projecting a
// ground vector at map angle `a` through that camera gives, in screen
// coords (x right, y down):
//   x = cos(a - PI/4)            (NE = screen right, SW = screen left)
//   y = -sin(a - PI/4) / sqrt(3) (NW = screen up, SE = screen down)
// A relative "turn left" arrow is wrong in iso: heading south, straight
// ahead is screen DOWN. Arrows must show the screen direction of travel;
// the hold side (which half to press) is a separate, labelled fact.
export const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export interface ScreenVector { x: number; y: number }
export function isoScreenVector(worldAngle: number): ScreenVector {
  const a = worldAngle - Math.PI / 4;
  return { x: Math.cos(a), y: -Math.sin(a) / Math.sqrt(3) };
}
// Chase cam: forward is screen up, left turn bends screen-left.
export function chaseScreenVector(relAngle: number): ScreenVector {
  return { x: -Math.sin(relAngle), y: -Math.cos(relAngle) };
}
// CSS rotation for a right-pointing glyph (▶) to aim along a screen vector.
export function arrowDeg(v: ScreenVector): number {
  return Math.atan2(v.y, v.x) * 180 / Math.PI;
}

export type HoldSide = "left" | "right" | null;
export interface TurnGuidance {
  rel: number; // target angle relative to heading, + = left (CCW on map)
  hold: HoldSide; // which screen half to hold; null = go straight
  deg: number; // screen direction of travel, CSS degrees for ▶
}
const STRAIGHT_REL = 0.18;
export function turnGuidance(heading: number, targetAngle: number,
  camMode: "iso" | "chase"): TurnGuidance {
  const rel = wrapAngle(targetAngle - heading);
  // Target behind at speed: never demand a U-turn hold (sign is arbitrary
  // at rel=PI). Guide straight to the next junction instead.
  const behind = Math.abs(rel) > 2.4;
  const hold: HoldSide = behind || Math.abs(rel) < STRAIGHT_REL
    ? null : rel > 0 ? "left" : "right";
  const v = camMode === "iso"
    ? isoScreenVector(behind ? heading : targetAngle)
    : chaseScreenVector(behind ? 0 : rel);
  return { rel, hold, deg: arrowDeg(v) };
}
// Screen direction of a world point relative to the player (exit / cop pills).
export function bearingDeg(heading: number, worldAngle: number,
  camMode: "iso" | "chase"): number {
  const v = camMode === "iso"
    ? isoScreenVector(worldAngle)
    : chaseScreenVector(wrapAngle(worldAngle - heading));
  return arrowDeg(v);
}

// Iso camera look-ahead: metres ahead of the player to centre the view,
// capped so the player's screen offset stays inside the portrait frame
// for every heading (E/W headings project almost fully screen-x, where
// the view is narrow; uncapped ahead pushed the hero off the edge).
export function isoAhead(heading: number, speed: number,
  viewH: number, aspect: number): number {
  const want = 24 + speed * 0.42;
  const v = isoScreenVector(heading);
  const dxFrac = Math.abs(want * v.x) / (viewH * aspect);
  const dyFrac = Math.abs(want * v.y) / viewH;
  const scale = Math.min(1, 0.24 / Math.max(dxFrac, 1e-6),
    0.2 / Math.max(dyFrac, 1e-6));
  return want * scale;
}

// ---- rear-view mirror framing ----
// Goal: the pursuer reads at a glance at ANY distance: near-constant
// apparent size (~64% of mirror height, ~69px tall / ~73px wide in the
// 198x108 inset), never clipped at 20m, never a speck at 94m. Achieved
// with a distance-clamped cop scale plus a telephoto mirror FOV, with
// the camera cheated partway toward the cop. Apparent size is computed
// at the cop's FRONT plane (closest point), so perspective magnification
// of the nose cannot push the silhouette out of frame when close.
export const MIRROR_W = 198, MIRROR_H = 108;
const COP_H = 1.95, COP_W = 2.06, COP_HALF_LEN = 2.53;
const TARGET_HEIGHT_FRAC = 0.64; // >=64px tall in the 108px inset
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export interface MirrorFraming {
  scale: number; // cop render scale in the mirror only
  fovDeg: number; // mirror camera vertical FOV
  camFrac: number; // camera cheat: fraction of player->cop gap travelled
  estHeightPx: number; // estimated cop silhouette height in the inset
  estWidthPx: number;
}
export function mirrorFraming(dist: number): MirrorFraming {
  const d = Math.max(4, dist);
  const scale = clamp(1.55 + d * 0.015, 1.6, 3.05);
  // Close up, back the inset camera ahead of the player so the cop's
  // nose is not in the lens; far away, cheat toward the cop.
  const camFrac = d < 16
    ? clamp(-0.45 + d * 0.035, -0.45, 0.12)
    : clamp(0.05 + d * 0.0037, 0.12, 0.42);
  const effDist = d * (1 - camFrac);
  const frontDist = Math.max(4.5, effDist - COP_HALF_LEN * scale);
  const tanHalf = (COP_H * scale) / (2 * frontDist * TARGET_HEIGHT_FRAC);
  const fovDeg = clamp(2 * Math.atan(tanHalf) * 180 / Math.PI, 9, 50);
  const vertExtent = 2 * frontDist * Math.tan(fovDeg * Math.PI / 360);
  return {
    scale, fovDeg, camFrac,
    estHeightPx: MIRROR_H * (COP_H * scale) / vertExtent,
    estWidthPx: MIRROR_W * (COP_W * scale) / (vertExtent * (MIRROR_W / MIRROR_H)),
  };
}

// The mirror aims at the most-behind pursuer, not merely the nearest:
// a cop ahead must not steal the mirror from the one on your tail.
export interface MirrorTarget { index: number; dist: number; behind: number }
export function pickMirrorCop(
  player: { x: number; y: number; heading: number },
  police: { x: number; y: number }[],
): MirrorTarget {
  const fx = Math.cos(player.heading), fy = Math.sin(player.heading);
  let best = 0, bestScore = Infinity;
  police.forEach((c, i) => {
    const forward = (c.x - player.x) * fx + (c.y - player.y) * fy;
    const dist = Math.hypot(c.x - player.x, c.y - player.y);
    const score = forward + dist * 0.35;
    if (score < bestScore) { bestScore = score; best = i; }
  });
  const c = police[best]!;
  return {
    index: best,
    dist: Math.hypot(c.x - player.x, c.y - player.y),
    behind: -((c.x - player.x) * fx + (c.y - player.y) * fy),
  };
}
