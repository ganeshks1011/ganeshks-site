import type { Heading, TurnTier } from "../core";

// Rider presentation physics, pure. The deterministic game core
// (tap judgement, lane, scoring) never reads this. It drives how
// Cookie's scooter moves on screen: spring-damper suspension and
// lean with overshoot, and wheel rotation matched to ground
// speed. The fall tumble is a Matter.js rigid body in render/;
// everything else is this small integrator, substepped so it is
// stable at any frame rate.

export interface Spring {
  value: number;
  velocity: number;
}

export function createSpring(value = 0): Spring {
  return { value, velocity: 0 };
}

// Semi-implicit Euler spring-damper toward a target, substepped
// at 240Hz so stiff springs stay stable on slow frames.
export function stepSpring(
  spring: Spring,
  target: number,
  stiffness: number,
  damping: number,
  dtSeconds: number,
): Spring {
  if (dtSeconds <= 0) return spring;
  const steps = Math.max(1, Math.ceil(dtSeconds / (1 / 240)));
  const stepDt = dtSeconds / steps;
  let { value, velocity } = spring;
  for (let i = 0; i < steps; i += 1) {
    const acceleration = stiffness * (target - value)
      - damping * velocity;
    velocity += acceleration * stepDt;
    value += velocity * stepDt;
  }
  return { value, velocity };
}

// Kick a spring's velocity: a turn, a joint bump or a star
// collect excites the suspension instead of teleporting it.
export function kickSpring(spring: Spring, impulse: number): Spring {
  return { value: spring.value, velocity: spring.velocity + impulse };
}

// Wheel rotation in screen space (canvas angles grow clockwise).
// Riding up-right (heading u) the top of the wheel moves toward
// travel, so the wheel turns clockwise: positive. The sprite is
// mirrored for up-left (heading v), so the same physical roll
// reads counter-clockwise: negative. This sign is the v3
// replacement for the v2 ball-spin correctness test.
export function wheelAngleDelta(
  heading: Heading,
  distanceTiles: number,
  wheelRadiusTiles: number,
): number {
  if (wheelRadiusTiles <= 0) return 0;
  const magnitude = distanceTiles / wheelRadiusTiles;
  return heading === "u" ? magnitude : -magnitude;
}

// Lean into a turn: banking toward the inside of the new
// heading. Screen-space sign: turning to u (up-right) leans
// clockwise, turning to v leans counter-clockwise.
export function leanTargetForHeading(heading: Heading): number {
  return heading === "u" ? 0.16 : -0.16;
}

// Skid threshold (Ganesh 2026-12-28): slow turns are clean
// steer-and-lean; fast turns skid. Base speed runs 2.8 tiles/s
// at L1 to 3.85 at L100, tempo pads boost above base, so 3.15
// means skids start around the mid levels or on a tempo boost
// earlier: predictable from speed, never random.
export const SKID_SPEED_TILES_PER_SECOND = 3.15;

// Council mastery fix: skid is the edge-tier reward/risk
// signal, not the default at speed. Clean/perfect turns at
// speed stay clean arcs; only edge-tier turns skid.
export function isSkidTurn(
  speedTilesPerSecond: number,
  tier: TurnTier = "edge",
): boolean {
  return tier === "edge"
    && speedTilesPerSecond >= SKID_SPEED_TILES_PER_SECOND;
}
