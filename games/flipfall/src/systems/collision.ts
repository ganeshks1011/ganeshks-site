import { TUNING } from "../config";
import { clamp } from "../core";
import type { Layout, Obstacle, Orb } from "../core";

export function circleHitsRect(
  cx: number,
  cy: number,
  radius: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): boolean {
  const nearestX = clamp(cx, rx, rx + rw);
  const nearestY = clamp(cy, ry, ry + rh);
  const dx = cx - nearestX;
  const dy = cy - nearestY;
  return dx * dx + dy * dy < radius * radius;
}

export function obstacleTop(obstacle: Obstacle, layout: Layout): number {
  return obstacle.side === "floor"
    ? layout.floorY - obstacle.height
    : layout.ceilY;
}

export function hitsObstacle(
  playerX: number,
  playerY: number,
  layout: Layout,
  obstacle: Obstacle,
): boolean {
  return circleHitsRect(
    playerX,
    playerY,
    layout.playerRadius * TUNING.hitboxScale,
    obstacle.x,
    obstacleTop(obstacle, layout),
    obstacle.width,
    obstacle.height,
  );
}

// Gap between the player edge and the block tip when it passes.
// Negative means the player was past the tip (no close call).
export function passClearance(
  playerY: number,
  layout: Layout,
  obstacle: Obstacle,
): number {
  return obstacle.side === "floor"
    ? layout.floorY - obstacle.height - (playerY + layout.playerRadius)
    : playerY - layout.playerRadius - (layout.ceilY + obstacle.height);
}

export function isCloseCall(clearance: number, scale: number): boolean {
  return clearance >= 0 && clearance < TUNING.nearMissPx * scale;
}

export function collectsOrb(
  playerX: number,
  playerY: number,
  layout: Layout,
  orb: Orb,
): boolean {
  const dx = orb.x - playerX;
  const dy = orb.y - playerY;
  const reach = orb.radius + layout.playerRadius;
  return dx * dx + dy * dy < reach * reach;
}
