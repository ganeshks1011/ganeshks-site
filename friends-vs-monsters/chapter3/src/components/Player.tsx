import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { CapsuleCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import {
  COYOTE_SECONDS, DEEP_WATER_SPEED_FACTOR, MODEL_PATHS,
  PLAYER_JUMP_VELOCITY, PLAYER_SPEED,
} from "../constants";
import { input, playerFacing, playerPosition } from "../input";
import { useGameStore } from "../store";
import { Model } from "./Model";

const CAPSULE_RADIUS = 0.34;
const CAPSULE_HALF_HEIGHT = 0.42;
const HERO_HEIGHT_METERS = 1.3;
const GROUND_NORMAL_MIN_Y = 0.55;

const JUMP_BUFFER_SECONDS = 0.3;

interface PlayerProps {
  /** Stages may slow the player (deep water) but never teleport them. */
  speedFactorAt?: ((x: number, z: number) => number) | undefined;
  firstPerson?: boolean;
}

// Rapier capsule character: WASD/arrows + touch joystick, Space/JUMP
// with coyote time. Newest touch always wins (input.ts), spawn is
// depenetrated by Rapier itself, movement can never be input-locked.
export function Player({ speedFactorAt, firstPerson = false }: PlayerProps) {
  const body = useRef<RapierRigidBody>(null);
  const heroGroup = useRef<THREE.Group>(null);
  const groundedAt = useRef(-Infinity);
  const jumpQueuedAt = useRef(-Infinity);
  const spawn = useGameStore((state) => state.spawn);
  const spawnYaw = useGameStore((state) => state.spawnYaw);
  const stage = useGameStore((state) => state.stage);

  // Same-stage respawn (truck parkour checkpoint, restart): RigidBody
  // position prop only applies on mount, so teleport the body here.
  useEffect(() => {
    const rigidBody = body.current;
    if (!rigidBody) return;
    rigidBody.setTranslation({ x: spawn[0], y: spawn[1], z: spawn[2] }, true);
    rigidBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  }, [spawn]);

  useEffect(() => {
    input.cameraYaw = spawnYaw;
    input.moveX = 0;
    input.moveZ = 0;
    input.jumpQueued = false;
  }, [stage, spawnYaw]);

  useEffect(() => {
    const keys = new Set<string>();
    let keyboardDriving = false;
    const applyKeys = () => {
      const forward = keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0;
      const back = keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0;
      const left = keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0;
      const right = keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0;
      // Only zero movement the keyboard itself set; never cancel a
      // held touch joystick (iPad movement lesson).
      if (forward || back || left || right) {
        keyboardDriving = true;
        input.moveZ = forward - back;
        input.moveX = right - left;
      } else if (keyboardDriving) {
        keyboardDriving = false;
        input.moveZ = 0;
        input.moveX = 0;
      }
    };
    const down = (event: KeyboardEvent) => {
      if (event.code === "Space") { input.jumpQueued = true; event.preventDefault(); }
      if (event.code === "KeyE" || event.code === "Enter") input.useQueued = true;
      keys.add(event.code);
      applyKeys();
    };
    const up = (event: KeyboardEvent) => { keys.delete(event.code); applyKeys(); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useFrame(() => {
    const rigidBody = body.current;
    if (!rigidBody) return;
    const now = performance.now() / 1000;
    const velocity = rigidBody.linvel();
    const position = rigidBody.translation();
    // Safety net: never fall through the world (slow asset loads).
    if (position.y < -4) {
      const spawn = useGameStore.getState().spawn;
      rigidBody.setTranslation({ x: spawn[0], y: spawn[1], z: spawn[2] }, true);
      rigidBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }
    playerPosition.x = position.x;
    playerPosition.y = position.y;
    playerPosition.z = position.z;

    // Camera-relative movement.
    const yaw = input.cameraYaw;
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const wishX = input.moveX * cos - input.moveZ * sin;
    const wishZ = -input.moveX * sin - input.moveZ * cos;
    const length = Math.hypot(wishX, wishZ);
    const factor = speedFactorAt ? speedFactorAt(position.x, position.z) : 1;
    const speed = PLAYER_SPEED * Math.min(factor, 1) * (factor < 1 ? 1 : 1);
    const targetX = length > 0.01 ? (wishX / Math.max(length, 1)) * speed : 0;
    const targetZ = length > 0.01 ? (wishZ / Math.max(length, 1)) * speed : 0;

    if (Math.abs(velocity.y) < 0.8) groundedAt.current = now;
    let nextY = velocity.y;
    const coyoteAlive = now - groundedAt.current <= COYOTE_SECONDS;
    if (input.jumpQueued) jumpQueuedAt.current = now;
    input.jumpQueued = false;
    const jumpBuffered = now - jumpQueuedAt.current <= JUMP_BUFFER_SECONDS;
    if (jumpBuffered && coyoteAlive) {
      nextY = PLAYER_JUMP_VELOCITY;
      groundedAt.current = -Infinity;
      jumpQueuedAt.current = -Infinity;
    }
    rigidBody.setLinvel({ x: targetX, y: nextY, z: targetZ }, true);

    if (length > 0.05) {
      playerFacing.yaw = Math.atan2(targetX, targetZ);
    } else if (firstPerson) {
      playerFacing.yaw = yaw + Math.PI;
    }
    if (heroGroup.current) {
      heroGroup.current.rotation.y = playerFacing.yaw;
      heroGroup.current.visible = !firstPerson;
    }
  });

  return (
    <RigidBody
      ref={body}
      colliders={false}
      position={[spawn[0], spawn[1], spawn[2]]}
      lockRotations
      canSleep={false}
      ccd
      onCollisionEnter={({ manifold }) => {
        if (manifold.normal().y > GROUND_NORMAL_MIN_Y) {
          groundedAt.current = performance.now() / 1000;
        }
      }}
    >
      <CapsuleCollider args={[CAPSULE_HALF_HEIGHT, CAPSULE_RADIUS]} position={[0, CAPSULE_HALF_HEIGHT + CAPSULE_RADIUS, 0]} friction={0} />
      <group ref={heroGroup} position={[0, 0, 0]}>
        <Model url={MODEL_PATHS.hero} heightMeters={HERO_HEIGHT_METERS} sway />
      </group>
    </RigidBody>
  );
}

export { DEEP_WATER_SPEED_FACTOR };
