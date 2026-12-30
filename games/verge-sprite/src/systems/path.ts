import type { Vec } from "../core";

// Travelled-path recording for the scorch seam and the game-over
// mini trace. Points are spaced so the seam stays smooth without
// unbounded growth; the cap drops the oldest points (the seam
// fades behind the camera long before the cap matters, and the
// trace downsamples separately in the controller).

export const SEAM_POINT_SPACING_TILES = 0.14;
export const SEAM_MAX_POINTS = 260;

export function appendPathPoint(
  path: Vec[],
  point: Vec,
  spacingTiles: number = SEAM_POINT_SPACING_TILES,
  maxPoints: number = SEAM_MAX_POINTS,
): boolean {
  const last = path[path.length - 1];
  if (last && Math.hypot(point.u - last.u, point.v - last.v)
    < spacingTiles) {
    return false;
  }
  path.push({ u: point.u, v: point.v });
  while (path.length > maxPoints) path.shift();
  return true;
}

// Arc distance from each point to the end of the path, used to
// cool/fade the seam behind the ball.
export function distancesBehind(path: readonly Vec[]): number[] {
  const distances = new Array<number>(path.length).fill(0);
  let accumulated = 0;
  for (let i = path.length - 2; i >= 0; i -= 1) {
    const a = path[i]!;
    const b = path[i + 1]!;
    accumulated += Math.hypot(b.u - a.u, b.v - a.v);
    distances[i] = accumulated;
  }
  return distances;
}
