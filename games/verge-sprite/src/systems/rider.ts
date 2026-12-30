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
// steer-and-lean; fast turns skid. vs3 base speed runs
// 3.0 tiles/s at L1 to 3.72 at L100, so 3.45 means edge-tier
// skids start around level 50 or on a tempo boost earlier:
// predictable from speed, never random.
export const SKID_SPEED_TILES_PER_SECOND = 3.45;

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

// Turn cross-fade opacities (vs4, round-03 P1 ghost twin): the
// old sine bump kept ride and lean both near half opacity for
// a third of the arc, reading as a second bear. This curve is
// single-silhouette: ride is gone by 9% of the arc, the turn
// pose owns the middle at full opacity, and ride only returns
// after 88% as the turn pose leaves. At every t at most one
// pose exceeds 0.35 opacity outside a brief hand-off.
export function turnPoseOpacities(turnT: number): {
  ride: number; turn: number;
} {
  const t = Math.min(1, Math.max(0, turnT));
  const smooth = (from: number, to: number): number => {
    const x = Math.min(1, Math.max(0, (t - from) / (to - from)));
    return x * x * (3 - 2 * x);
  };
  const turn = Math.min(smooth(0, 0.14), 1 - smooth(0.84, 0.97));
  const ride = t < 0.5
    ? 1 - smooth(0, 0.09)
    : smooth(0.9, 1);
  return { ride, turn: t >= 1 ? 0 : turn };
}

// Sprite contact anchoring (vs5, Ganesh 2026-12-30: "The
// position looks incorrect for sprite"). The 3D billboard used
// to place the plane CENTRE over the physics point and rotate
// the heading tilt about that centre, so the rear wheel, half
// a sprite height below the pivot, swung sideways off the road
// centreline by sin(tilt) * 0.5 * height (0.233 world units on
// the ride pose, sign flipping with heading/mirror) while the
// contact shadow stayed on the centreline. The turn poses had
// a pivot compensation that assumed the contact sat at the
// bottom centre of the texture, which it does not: the scarf
// and the 3/4 rear view put the rear-wheel contact well off
// centre in every pose. Measured on the shipped cutouts
// (alpha > 128 cluster in the bottom 0.5% rows, i.e. the tyre
// patch touching the ground line): x/y fractions of texture
// size, y from the top.
export type RiderSpritePose =
  | "ride" | "lean" | "skid" | "sad" | "celebrate";

export const RIDER_SPRITE_CONTACT: Record<
  RiderSpritePose, { x: number; y: number }
> = {
  ride: { x: 0.524, y: 0.998 },
  lean: { x: 0.711, y: 0.998 },
  skid: { x: 0.794, y: 0.998 },
  sad: { x: 0.2, y: 0.998 },
  celebrate: { x: 0.522, y: 0.998 },
};

// Contact point in unit-plane local coords (origin at plane
// centre, y up), before scale/mirror/rotation.
export function spriteContactLocal(
  pose: RiderSpritePose,
): { x: number; y: number } {
  const contact = RIDER_SPRITE_CONTACT[pose];
  return { x: contact.x - 0.5, y: 0.5 - contact.y };
}

// Screen-plane offset of the contact point from the plane
// centre for a sprite of the given world width/height, mirror
// sign (-1 | 1, fractional mid-turn) and screen rotation.
// The renderer places the centre at target minus this offset
// (applied through the full billboard quaternion), so the
// tyre patch lands exactly on the physics point, the road
// centreline and the contact shadow, on both headings.
export function spriteContactScreenOffset(
  pose: RiderSpritePose,
  width: number,
  height: number,
  mirror: number,
  rotationRadians: number,
): { x: number; y: number } {
  const local = spriteContactLocal(pose);
  const scaledX = local.x * width * mirror;
  const scaledY = local.y * height;
  const cos = Math.cos(rotationRadians);
  const sin = Math.sin(rotationRadians);
  return {
    x: cos * scaledX - sin * scaledY,
    y: sin * scaledX + cos * scaledY,
  };
}

// Debug/evidence: where the visible tyre patch projects
// versus the road centreline (physics point) in screen px.
export interface SpriteContactDebug {
  pose: string;
  heading: string;
  contactXPct: number;
  contactYPct: number;
  centrelineXPct: number;
  centrelineYPct: number;
  dxPx: number;
  dyPx: number;
  turnPose: string;
  turnDxPx: number;
  turnDyPx: number;
}
