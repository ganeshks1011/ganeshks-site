import { clamp } from "../core";
import type { Vec } from "../core";

// Rolling-crust math, pure. The ball's surface carries spots and
// a molten seam; orientation is a quaternion integrated about the
// axis perpendicular to velocity at the true rolling rate v/r,
// reduced above 4 tiles/s so the crust stays readable on fast
// tempo pads. Projection is orthographic along the isometric
// view direction, so the silhouette stays a circle of the same
// radius and centre as v1: only the surface moves.

export interface Quat {
  w: number;
  x: number;
  y: number;
  z: number;
}

export interface Spot {
  // Unit vector in ball-local space (u, v, up).
  at: readonly [number, number, number];
  radius: number;
  pale: boolean;
}

export const CRUST_SPOTS: readonly Spot[] = [
  { at: normalize([0.62, 0.25, 0.74]), radius: 0.2, pale: false },
  { at: normalize([-0.55, 0.68, 0.49]), radius: 0.17, pale: false },
  { at: normalize([0.12, -0.83, 0.54]), radius: 0.19, pale: false },
  { at: normalize([-0.3, -0.35, 0.89]), radius: 0.15, pale: true },
  { at: normalize([0.85, -0.4, 0.34]), radius: 0.16, pale: false },
  { at: normalize([-0.75, -0.55, 0.36]), radius: 0.18, pale: true },
];

// Seam great circle: plane normal in ball-local space.
export const SEAM_NORMAL: readonly [number, number, number] =
  normalize([0.45, -0.62, 0.64]);

function normalize(
  v: readonly [number, number, number],
): readonly [number, number, number] {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
}

export function identityRoll(): Quat {
  return { w: 1, x: 0, y: 0, z: 0 };
}

// Rate reduction above 4 tiles/s: 1x at 4, easing to 0.78x at
// 5.5 tiles/s (only fast tempo pads reach that in v2).
export function rollRateFactor(speedTilesPerSecond: number): number {
  if (speedTilesPerSecond <= 4) return 1;
  const t = clamp((speedTilesPerSecond - 4) / 1.5, 0, 1);
  return 1 - 0.22 * t;
}

// Advance orientation for a ground displacement. Axis is
// up x velocity (rolling without slipping), angle is
// distance / radius, scaled by the rate factor.
export function advanceRoll(
  orientation: Quat,
  displacement: Vec,
  radiusTiles: number,
  speedTilesPerSecond: number,
): Quat {
  const distance = Math.hypot(displacement.u, displacement.v);
  if (distance < 1e-9 || radiusTiles <= 0) return orientation;
  const dirU = displacement.u / distance;
  const dirV = displacement.v / distance;
  // up x dir, with up = +z: (-dirV, dirU, 0) in (u, v, z).
  const axis: readonly [number, number, number] = [-dirV, dirU, 0];
  const angle = (distance / radiusTiles)
    * rollRateFactor(speedTilesPerSecond);
  const half = angle / 2;
  const s = Math.sin(half);
  const delta: Quat = {
    w: Math.cos(half), x: axis[0] * s, y: axis[1] * s, z: 0,
  };
  return normalizeQuat(multiplyQuat(delta, orientation));
}

function multiplyQuat(a: Quat, b: Quat): Quat {
  return {
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  };
}

function normalizeQuat(q: Quat): Quat {
  const length = Math.hypot(q.w, q.x, q.y, q.z) || 1;
  return {
    w: q.w / length, x: q.x / length,
    y: q.y / length, z: q.z / length,
  };
}

export function rotateVector(
  q: Quat,
  v: readonly [number, number, number],
): readonly [number, number, number] {
  const [vx, vy, vz] = v;
  const tx = 2 * (q.y * vz - q.z * vy);
  const ty = 2 * (q.z * vx - q.x * vz);
  const tz = 2 * (q.x * vy - q.y * vx);
  return [
    vx + q.w * tx + (q.y * tz - q.z * ty),
    vy + q.w * ty + (q.z * tx - q.x * tz),
    vz + q.w * tz + (q.x * ty - q.y * tx),
  ];
}

// Camera basis for the isometric view. Screen right and up are
// orthonormal, so a sphere projects to a circle. Heading +u
// projects to screen angle -30 degrees, +v to 210, matching the
// renderer's ground projection.
const SCREEN_RIGHT: readonly [number, number, number] =
  normalize([1, -1, 0]);
const SCREEN_UP: readonly [number, number, number] =
  normalize([-0.5, -0.5, 1]);
const VIEW_DIR: readonly [number, number, number] =
  normalize([0.5, 0.5, 0.5]);

export interface ProjectedSpot {
  // Disc coordinates in [-1, 1]; y is screen-down.
  x: number;
  y: number;
  // Toward the viewer in [-1, 1]; negative is the far side.
  depth: number;
}

export function projectSurfacePoint(
  orientation: Quat,
  local: readonly [number, number, number],
): ProjectedSpot {
  const world = rotateVector(orientation, local);
  const dot = (a: readonly [number, number, number]) =>
    world[0] * a[0] + world[1] * a[1] + world[2] * a[2];
  return {
    x: dot(SCREEN_RIGHT),
    y: -dot(SCREEN_UP),
    depth: dot(VIEW_DIR),
  };
}

// Points around the seam great circle, in ball-local space.
export function seamCirclePoints(
  count: number,
): Array<readonly [number, number, number]> {
  const normal = SEAM_NORMAL;
  const seed: readonly [number, number, number] =
    Math.abs(normal[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const a = normalize([
    normal[1] * seed[2] - normal[2] * seed[1],
    normal[2] * seed[0] - normal[0] * seed[2],
    normal[0] * seed[1] - normal[1] * seed[0],
  ]);
  const b: readonly [number, number, number] = [
    normal[1] * a[2] - normal[2] * a[1],
    normal[2] * a[0] - normal[0] * a[2],
    normal[0] * a[1] - normal[1] * a[0],
  ];
  const points: Array<readonly [number, number, number]> = [];
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    points.push([
      a[0] * cos + b[0] * sin,
      a[1] * cos + b[1] * sin,
      a[2] * cos + b[2] * sin,
    ]);
  }
  return points;
}
