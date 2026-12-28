import { TUNING } from "../config";
import type { Gate, GateGeometry, Layout } from "../core";
import { gateWidth } from "./gates";

// Distance from a point to an axis-aligned rect (0 when inside).
export function pointRectDistance(
  px: number,
  py: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): number {
  const dx = Math.max(rx - px, 0, px - (rx + rw));
  const dy = Math.max(ry - py, 0, py - (ry + rh));
  return Math.sqrt(dx * dx + dy * dy);
}

// Clearance between the orb edge and the nearest pillar of a
// gate. Negative means overlap; death needs overlap beyond the
// hitbox forgiveness.
export function gateClearance(
  gate: Gate,
  geo: GateGeometry,
  layout: Layout,
  orbY: number,
  radius: number,
): number {
  const width = gateWidth(layout);
  return (
    Math.min(
      pointRectDistance(
        layout.orbX,
        orbY,
        gate.x,
        -layout.h,
        width,
        layout.h + geo.gapTop,
      ),
      pointRectDistance(layout.orbX, orbY, gate.x, geo.gapBottom, width, layout.h),
    ) - radius
  );
}

export function isFatalClearance(clearance: number): boolean {
  return clearance < -TUNING.hitboxForgivenessPx;
}

// How many px too fat the orb was for the gap, when its centre
// was inside the gap. Null when it hit a pillar head-on.
export function tooFatPx(
  geo: GateGeometry,
  orbY: number,
  radius: number,
): number | null {
  if (orbY <= geo.gapTop || orbY >= geo.gapBottom) return null;
  const verticalClearance = Math.min(
    orbY - geo.gapTop - radius,
    geo.gapBottom - orbY - radius,
  );
  return Math.max(1, Math.ceil(-verticalClearance));
}

export function gemTouched(
  gem: { x: number; y: number },
  layout: Layout,
  orbY: number,
  radius: number,
): boolean {
  const gemRadius = 9 * layout.radiusScale;
  const dx = gem.x - layout.orbX;
  const dy = gem.y - orbY;
  return dx * dx + dy * dy <= Math.pow(radius + gemRadius * 0.7, 2);
}
