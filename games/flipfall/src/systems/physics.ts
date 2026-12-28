import { TUNING } from "../config";
import { clamp } from "../core";
import type { Layout, PlayerState } from "../core";

export interface PhysicsResult {
  landed: boolean;
  impactSpeed: number;
}

const LAND_SQUASH_SPEED = 240;
const SQUASH_DECAY = 7;

export function flipPlayer(player: PlayerState): void {
  player.gravity = player.gravity === 1 ? -1 : 1;
  player.vy = player.gravity * TUNING.flipImpulse;
  player.grounded = false;
}

// One deterministic step. Time and layout are injected; no clock,
// no DOM. Mutates the player the controller owns.
export function stepPlayer(
  player: PlayerState,
  dt: number,
  layout: Layout,
): PhysicsResult {
  player.vy = clamp(
    player.vy + player.gravity * TUNING.gravity * dt,
    -TUNING.terminalVelocity,
    TUNING.terminalVelocity,
  );
  player.y += player.vy * dt;
  player.squash = Math.max(0, player.squash - dt * SQUASH_DECAY);

  const wasGrounded = player.grounded;
  const radius = layout.playerRadius;
  player.grounded = false;
  let landed = false;
  let impactSpeed = 0;
  if (player.y >= layout.floorY - radius) {
    player.y = layout.floorY - radius;
    impactSpeed = Math.abs(player.vy);
    landed = !wasGrounded;
    player.vy = 0;
    player.grounded = true;
  } else if (player.y <= layout.ceilY + radius) {
    player.y = layout.ceilY + radius;
    impactSpeed = Math.abs(player.vy);
    landed = !wasGrounded;
    player.vy = 0;
    player.grounded = true;
  }
  if (landed && impactSpeed > LAND_SQUASH_SPEED) player.squash = 1;
  return { landed, impactSpeed };
}

export function scrollSpeed(elapsedSeconds: number): number {
  return Math.min(
    TUNING.maxSpeed,
    TUNING.startSpeed + elapsedSeconds * TUNING.speedRamp,
  );
}
