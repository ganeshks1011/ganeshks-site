// Animal movement: path sampling and the walk/sniff/idle/sleep spot
// cycle. Time is injected (`now`), attraction is evaluated by the
// caller once and passed in, and collision resolution is a callback —
// so movement is deterministic and unit-testable. Runtime mutation is
// explicit: stepAnimalSpot advances the controller-owned runtime,
// readAnimalSpot only reads it.
import { GAIT } from "./catalog";
import { applyFacing } from "./facing";
import { FOOT_RX, FOOT_RY } from "./obstacles";
import { sakuraRestSpot } from "../systems";
import type { SakuraPlacement } from "../systems";
import type {
  AnimalActivity, AnimalConfig, AnimalPeer, AnimalRuntime, AnimalSpot,
  AttractionResult, CollisionBody, DecorItem, GardenBounds,
} from "./types";

export const DOG_FOLLOW_PERIOD_MS = 18000;
export const DOG_FOLLOW_OFFSET_X = -54;
export const DOG_FOLLOW_OFFSET_Y = 26;
export const DOG_WANDER_RADIUS_X = 90;
export const DOG_WANDER_RADIUS_Y = 18;
export const DOG_WANDER_DROP_Y = 64;
export const DOG_DIG_OFFSET_X = 52;
export const DOG_DIG_OFFSET_Y = 30;
export const DOG_DIG_ARRIVE_PX = 26;
export const ANCHOR_ORBIT_RADIUS = 52;
export const ANCHOR_ORBIT_FLATTEN = 0.38;
export const ANCHOR_ORBIT_TURNS = 3;
export const FROG_POND_RADIUS_X = 74;
export const FROG_POND_RADIUS_Y = 20;
export const FROG_POND_DROP_Y = 22;
export const DEER_PATH_MARGIN = 40;
export const PERIMETER_PAD_Y_TOP = 0.62;
export const PERIMETER_PAD_Y_BOTTOM = 0.72;

export const ACTIVITY_CYCLE_MS = 6500;
export const ACTIVITY_PHASE_SCALE = 17;
export const MAX_STEP_MS = 250;
export const VELOCITY_SAMPLE_EPSILON = 0.0015;
export const DOG_ACCEL = 300;
export const ANIMAL_ACCEL = 420;
export const ARRIVE_RADIUS = 70;
export const ARRIVE_FLOOR = 0.15;
export const FACING_MIN_SPEED = 14;
/** On bump, head away from the obstacle this long before resuming. */
export const BUMP_DETOUR_MS = 900;
export const BUMP_MIN_CORRECTION_PX = 1.5;
export const BUMP_TANGENT_WEIGHT = 0.65;

export type ResolvePosition = (
  body: CollisionBody,
  pos: { x: number; y: number },
  peers?: readonly AnimalPeer[],
) => { x: number; y: number };

export interface MovementEnvironment {
  bounds: GardenBounds;
  decor: readonly DecorItem[];
  pondDecor?: DecorItem | null;
  boy?: { x: number; y: number } | null;
  /** Attraction for this animal, evaluated once by the caller. */
  attraction: AttractionResult;
  runtime?: AnimalRuntime;
  now: number;
  resolve: ResolvePosition;
  /** Other present animals (snapshot): separation + collision. */
  peers?: readonly AnimalPeer[];
  /** Waiting dig spot (PR-182): dog sniffs/sits beside it when
   *  not following the boy; pest deterrence takes priority. */
  digSpot?: { x: number; y: number } | null;
  /** Pet asked to follow the boy (PR-188). */
  followBoy?: boolean;
  pestActive?: boolean;
  /** Giant Sakura shade (PR-184): idle/sleep rest target.
   *  Pest, follow, dig and attraction anchors all win. */
  sakura?: Pick<SakuraPlacement, "x" | "y" | "width" | "trunkRx">
    | null;
}

/** Rest wins only for idle/sleep with nothing more urgent:
 *  no pest, no follow (pet or dog auto-follow), no dig spot,
 *  no attraction anchor, and never for the pond frog. */
export function sakuraRestTarget(
  cfg: AnimalConfig,
  state: AnimalActivity,
  env: MovementEnvironment,
): { x: number; y: number } | null {
  if (!env.sakura) return null;
  if (state !== "idle" && state !== "sleep") return null;
  if (env.pestActive || env.followBoy) return null;
  if (cfg.kind === "frog") return null;
  if (cfg.kind === "dog") {
    if (env.digSpot) return null;
    const autoFollow = Math.floor(env.now / DOG_FOLLOW_PERIOD_MS) % 2 === 0;
    if (autoFollow && env.boy) return null;
  }
  if (env.attraction.state === "staying" && env.attraction.anchor) {
    return null;
  }
  return sakuraRestSpot(env.sakura, cfg.phase);
}

/** Separation acts inside this multiple of the combined footprint. */
export const SEPARATION_INFLUENCE = 2.2;
/** Peak separation speed as a multiple of gait top speed. */
export const SEPARATION_STRENGTH = 1.4;

export interface SeparationForce { x: number; y: number }

/**
 * Reynolds separation between animal footprints (PR-034): push
 * away from every peer inside the influence ellipse, strongest at
 * contact. Coincident animals split deterministically by kind
 * order so they never oscillate through each other. Pure.
 */
export function separationForce(
  cfg: AnimalConfig,
  pos: { x: number; y: number },
  peers: readonly AnimalPeer[],
  topSpeed: number,
): SeparationForce {
  let forceX = 0;
  let forceY = 0;
  for (const peer of peers) {
    if (peer.kind === cfg.kind) continue;
    const rx = (FOOT_RX * cfg.scale + FOOT_RX * (peer.scale ?? 1))
      * SEPARATION_INFLUENCE;
    const ry = (FOOT_RY * cfg.scale + FOOT_RY * (peer.scale ?? 1))
      * SEPARATION_INFLUENCE;
    const dx = pos.x - peer.x;
    const dy = pos.y - peer.y;
    const dSq = (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
    if (dSq >= 1) continue;
    const strength = (1 - Math.sqrt(dSq)) * SEPARATION_STRENGTH * topSpeed;
    if (dSq < 1e-9) {
      forceX += (cfg.kind > peer.kind ? 1 : -1) * strength;
      continue;
    }
    // Ellipse-gradient direction: push along the footprint normal.
    const gx = dx / (rx * rx);
    const gy = dy / (ry * ry);
    const gl = Math.hypot(gx, gy) || 1;
    forceX += gx / gl * strength;
    forceY += gy / gl * strength;
  }
  return { x: forceX, y: forceY };
}

export function animalPosAt(
  cfg: AnimalConfig,
  t: number,
  env: MovementEnvironment,
): { x: number; y: number } {
  const bounds = env.bounds;
  if (env.followBoy && env.boy && cfg.kind !== "dog") {
    const angle = cfg.phase * Math.PI * 2;
    return env.resolve(cfg, {
      x: env.boy.x + Math.cos(angle) * 62,
      y: env.boy.y + 30 + Math.sin(angle) * 16,
    }, env.peers);
  }
  if (cfg.kind === "dog") {
    const follow = (env.followBoy || Math.floor(env.now / DOG_FOLLOW_PERIOD_MS) % 2 === 0)
      && env.boy != null;
    const base = env.digSpot && !env.pestActive
      ? { x: env.digSpot.x + DOG_DIG_OFFSET_X,
          y: env.digSpot.y + DOG_DIG_OFFSET_Y }
      : follow && env.boy
        ? { x: env.boy.x + DOG_FOLLOW_OFFSET_X,
            y: env.boy.y + DOG_FOLLOW_OFFSET_Y }
        : {
        x: (bounds.minX + bounds.maxX) / 2
          + Math.cos(t * Math.PI * 2) * DOG_WANDER_RADIUS_X,
          y: bounds.maxY + DOG_WANDER_DROP_Y
            + Math.sin(t * Math.PI * 2) * DOG_WANDER_RADIUS_Y,
        };
    return env.resolve(cfg, base, env.peers);
  }
  const att = env.attraction;
  const anchor = att.state === "staying" && att.anchor
    ? att.anchor
    : att.state === "leaving"
      ? env.runtime?.lastAnchor ?? null
      : null;
  if (anchor && cfg.kind !== "frog" && cfg.kind !== "deer") {
    const angle = t * Math.PI * 2 * ANCHOR_ORBIT_TURNS;
    return env.resolve(cfg, {
      x: anchor.x + Math.cos(angle) * ANCHOR_ORBIT_RADIUS,
      y: anchor.y + Math.sin(angle) * ANCHOR_ORBIT_RADIUS * ANCHOR_ORBIT_FLATTEN,
    }, env.peers);
  }
  if (cfg.kind === "frog" && env.pondDecor) {
    const angle = t * Math.PI * 2;
    return env.resolve(cfg, {
      x: env.pondDecor[1] + Math.cos(angle) * FROG_POND_RADIUS_X,
      y: env.pondDecor[2] + FROG_POND_DROP_Y
        + Math.sin(angle) * FROG_POND_RADIUS_Y,
    }, env.peers);
  }
  if (cfg.kind === "deer") {
    const k = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
    return env.resolve(cfg, {
      x: bounds.minX - DEER_PATH_MARGIN
        + k * (bounds.maxX - bounds.minX + DEER_PATH_MARGIN * 2),
      y: bounds.minY - cfg.pad,
    }, env.peers);
  }
  return env.resolve(cfg, perimeterPoint(cfg, t, bounds), env.peers);
}

/** Perimeter path around the plots, on grass only. */
function perimeterPoint(
  cfg: AnimalConfig,
  t: number,
  bounds: GardenBounds,
): { x: number; y: number } {
  const x0 = bounds.minX - cfg.pad;
  const x1 = bounds.maxX + cfg.pad;
  const y0 = bounds.minY - cfg.pad * PERIMETER_PAD_Y_TOP;
  const y1 = bounds.maxY + cfg.pad * PERIMETER_PAD_Y_BOTTOM;
  const w = x1 - x0;
  const h = y1 - y0;
  const perimeter = 2 * (w + h);
  const d = (((t % 1) + 1) % 1) * perimeter;
  if (d < w) return { x: x0 + d, y: y0 };
  if (d < w + h) return { x: x1, y: y0 + (d - w) };
  if (d < 2 * w + h) return { x: x1 - (d - w - h), y: y1 };
  return { x: x0, y: y1 - (d - 2 * w - h) };
}

export function activityAt(
  cfg: AnimalConfig,
  now: number,
  reducedMotion: boolean,
): AnimalActivity {
  if (reducedMotion) return "idle";
  const cycle = Math.floor(now / ACTIVITY_CYCLE_MS + cfg.phase * ACTIVITY_PHASE_SCALE) % 4;
  const states: AnimalActivity[] = ["walk", "sniff", "idle", "sleep"];
  return states[cycle];
}

export function createAnimalRuntime(cfg: AnimalConfig, now: number): AnimalRuntime {
  return {
    t: cfg.phase,
    last: now,
    face: 1,
    dirX: 1,
    dirY: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    gait: 0,
  };
}

/** Read the current spot from runtime without advancing anything. */
export function readAnimalSpot(
  runtime: AnimalRuntime,
  state: AnimalActivity,
): AnimalSpot {
  const smooth = runtime.smooth ?? { x: 0, y: 0 };
  return {
    x: smooth.x,
    y: smooth.y,
    face: runtime.face,
    dirX: runtime.dirX,
    dirY: runtime.dirY,
    vx: runtime.vx,
    vy: runtime.vy,
    state,
    speed: runtime.speed,
    gait: runtime.gait,
  };
}

/**
 * Advance one animal. Path time only advances while walking, so
 * sniff/idle/sleep stay put and retain last facing; walking faces
 * travel velocity (universal facing rule). Gait cadence, acceleration
 * and dog follow lag match the original tuning exactly.
 */
export function stepAnimalSpot(
  cfg: AnimalConfig,
  runtime: AnimalRuntime,
  now: number,
  reducedMotion: boolean,
  env: MovementEnvironment,
): AnimalSpot {
  let state = activityAt(cfg, now, reducedMotion);
  const dt = Math.max(0, Math.min(MAX_STEP_MS, now - runtime.last));
  runtime.last = now;
  if (state === "walk" && !reducedMotion) {
    runtime.t = (runtime.t + dt / cfg.speed) % 1;
    const ahead = animalPosAt(cfg, runtime.t + VELOCITY_SAMPLE_EPSILON, env);
    const behind = animalPosAt(cfg, runtime.t - VELOCITY_SAMPLE_EPSILON, env);
    const vx = ahead.x - behind.x;
    const vy = ahead.y - behind.y;
    applyFacing(runtime, vx, vy, Math.hypot(vx, vy) * 0.18);
  }
  const rest = sakuraRestTarget(cfg, state, env);
  const target = rest
    ? env.resolve(cfg, rest, env.peers)
    : animalPosAt(cfg, runtime.t, env);
  if (!runtime.smooth) runtime.smooth = { x: target.x, y: target.y };
  const gait = GAIT[cfg.kind] ?? GAIT.cat;
  const dx = target.x - runtime.smooth.x;
  const dy = target.y - runtime.smooth.y;
  const distance = Math.hypot(dx, dy);
  // Dog Sniff Dig (PR-182): the dog heads to its spot promptly
  // instead of waiting out the sniff/idle/sleep cycle, then
  // sniffs beside it. Pest deterrence keeps priority (env).
  if (env.followBoy && env.boy && !reducedMotion) {
    state = distance > 30 ? "walk" : "idle";
  }
  if (cfg.kind === "dog" && env.digSpot && !env.pestActive
    && !reducedMotion) {
    state = distance > DOG_DIG_ARRIVE_PX ? "walk" : "sniff";
  }
  // Heading to sakura shade reads as a walk; arrived, the
  // idle/sleep pose takes over under the canopy (PR-184).
  const headingToRest = !!rest && distance > 24 && !reducedMotion;
  if (headingToRest) state = "walk";
  // Dog follow lag: lower accel when following boy, trails then catches up.
  const accel = (cfg.kind === "dog" ? DOG_ACCEL : ANIMAL_ACCEL) * dt / 1000;
  // Reduced motion still reaches the anchor (PR-035): it walks
  // without bob/gait theatre instead of stranding at the old spot.
  const want = state === "walk" || reducedMotion
    ? gait.top * Math.min(1, distance / ARRIVE_RADIUS + ARRIVE_FLOOR)
    : 0;
  // (headingToRest flips state to walk above, so want covers it.)
  // Separation steering: veer away from peers before contact;
  // resolveAnimalPos push-out below is the no-overlap guarantee.
  const separation = env.peers && env.peers.length
    ? separationForce(cfg, runtime.smooth, env.peers, gait.top)
    : { x: 0, y: 0 };
  const bumping = now < (runtime.bumpUntil ?? 0) && want > 0;
  const desiredVx = bumping ? (runtime.bumpVx ?? 0)
    : (distance > 1 ? dx / distance * want : 0) + separation.x;
  const desiredVy = bumping ? (runtime.bumpVy ?? 0)
    : (distance > 1 ? dy / distance * want : 0) + separation.y;
  const dvx = desiredVx - runtime.vx;
  const dvy = desiredVy - runtime.vy;
  const dv = Math.hypot(dvx, dvy);
  if (dv > accel) {
    runtime.vx += dvx / dv * accel;
    runtime.vy += dvy / dv * accel;
  } else {
    runtime.vx = desiredVx;
    runtime.vy = desiredVy;
  }
  const beforeX = runtime.smooth.x;
  const beforeY = runtime.smooth.y;
  runtime.smooth.x += runtime.vx * dt / 1000;
  runtime.smooth.y += runtime.vy * dt / 1000;
  const intendedX = runtime.smooth.x;
  const intendedY = runtime.smooth.y;
  const pos = env.resolve(cfg, runtime.smooth, env.peers);
  runtime.smooth = { x: pos.x, y: pos.y };
  turnAfterBump(runtime, now, intendedX, intendedY, pos, gait.top);
  // Gait follows actual displacement, so an animal blocked by a plot
  // or peer does not walk in place (PR-035).
  const moved = Math.hypot(pos.x - beforeX, pos.y - beforeY);
  runtime.speed = dt > 0 ? moved / (dt / 1000) : 0;
  runtime.gait += moved * gait.cadence;
  if (runtime.speed > FACING_MIN_SPEED) {
    applyFacing(runtime, runtime.vx, runtime.vy, runtime.speed * 0.14);
  }
  return readAnimalSpot(runtime, state);
}

/**
 * Bump rule (Ganesh 2026-12-28): hitting a plot/decor/sign/peer
 * turns the animal away instead of pushing into it or walking
 * over it. Resolve push-out gives the surface normal; reflect
 * velocity across it, add a tangent so it veers round the edge,
 * and hold that heading briefly before resuming its path.
 */
function turnAfterBump(
  runtime: AnimalRuntime,
  now: number,
  intendedX: number,
  intendedY: number,
  resolved: { x: number; y: number },
  topSpeed: number,
): void {
  const correctionX = resolved.x - intendedX;
  const correctionY = resolved.y - intendedY;
  const correction = Math.hypot(correctionX, correctionY);
  const speed = Math.hypot(runtime.vx, runtime.vy);
  if (correction < BUMP_MIN_CORRECTION_PX || speed < FACING_MIN_SPEED) return;
  const normalX = correctionX / correction;
  const normalY = correctionY / correction;
  const intoSurface = runtime.vx * normalX + runtime.vy * normalY;
  if (intoSurface >= 0) return;
  const reflectedX = runtime.vx - 2 * intoSurface * normalX;
  const reflectedY = runtime.vy - 2 * intoSurface * normalY;
  const side = normalX * runtime.vy - normalY * runtime.vx >= 0 ? 1 : -1;
  const tangentX = -normalY * side;
  const tangentY = normalX * side;
  let headingX = reflectedX / speed + tangentX * BUMP_TANGENT_WEIGHT;
  let headingY = reflectedY / speed + tangentY * BUMP_TANGENT_WEIGHT;
  const heading = Math.hypot(headingX, headingY) || 1;
  headingX = headingX / heading * topSpeed;
  headingY = headingY / heading * topSpeed;
  runtime.bumpVx = headingX;
  runtime.bumpVy = headingY;
  runtime.bumpUntil = now + BUMP_DETOUR_MS;
  runtime.vx = headingX;
  runtime.vy = headingY;
  applyFacing(runtime, headingX, headingY, topSpeed * 0.14);
}
