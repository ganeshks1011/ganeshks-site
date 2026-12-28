import { TUNING } from "../config";
import { clamp, lerp } from "../core";
import type { OrbState } from "../core";

// Size s is 0 (tiny) to 1 (full swell). Tier 1 to 5.
export function tierForSize(size: number): number {
  return Math.min(5, 1 + Math.floor(clamp(size, 0, 1) * 5));
}

export function radiusForSize(size: number, scale: number): number {
  return lerp(TUNING.radiusMin, TUNING.radiusMax, clamp(size, 0, 1)) * scale;
}

// Net vertical acceleration. Positive is down.
// Anti-camping lives here: at tier 2 or below (size <= 0.39) this
// is always positive, so a tiny orb physically cannot climb.
// Hover sits near size 0.47 (tier 3). Real climbing needs tier 4
// or 5, which is fat.
export function netAccel(size: number): number {
  const buoyancy =
    TUNING.buoyancyMax * Math.pow(clamp(size, 0, 1), TUNING.buoyancyExponent);
  return TUNING.gravity - buoyancy;
}

// One fixed physics step. unit scales px to the viewport.
export function stepOrb(
  state: OrbState,
  holding: boolean,
  dt: number,
  unit: number,
): OrbState {
  if (holding) {
    state.size = clamp(state.size + dt / TUNING.expandSeconds, 0, 1);
  } else {
    state.size = clamp(state.size - dt / TUNING.shrinkSeconds, 0, 1);
  }
  state.vy += netAccel(state.size) * unit * dt;
  state.vy *= Math.exp(-TUNING.drag * dt);
  const maxVy = TUNING.maxVy * unit;
  state.vy = clamp(state.vy, -maxVy, maxVy);
  state.y += state.vy * dt;
  return state;
}
