import type { ReactNode } from "react";
import { CuboidCollider, RigidBody } from "@react-three/rapier";

interface GroundProps {
  size: readonly [number, number];
  color: string;
  position?: readonly [number, number, number];
}

// Flat ground slab with a fixed Rapier collider. Top surface at y=position[1].
export function Ground({ size, color, position = [0, 0, 0] }: GroundProps) {
  const thickness = 1;
  return (
    <RigidBody type="fixed" colliders={false} position={[position[0], position[1] - thickness / 2, position[2]]}>
      <CuboidCollider args={[size[0] / 2, thickness / 2, size[1] / 2]} friction={0} />
      <mesh receiveShadow>
        <boxGeometry args={[size[0], thickness, size[1]]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
    </RigidBody>
  );
}

interface BlockProps {
  size: readonly [number, number, number];
  color: string;
  position: readonly [number, number, number];
  rotationY?: number;
  children?: ReactNode;
}

// Solid themed block (wall, platform, exhibit). Capsule/box colliders
// only, never trimesh (AGENTS.md kid-friendly colliders).
export function Block({ size, color, position, rotationY = 0, children }: BlockProps) {
  return (
    <RigidBody type="fixed" colliders={false} position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} friction={0} />
      <mesh castShadow receiveShadow>
        <boxGeometry args={[size[0], size[1], size[2]]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      {children}
    </RigidBody>
  );
}

interface BoundaryWallsProps {
  halfExtent: number;
  /** Long stages (chase path) need a deeper rectangle, not a square:
      a square wall sat just past the first chase log and blocked
      Bujji invisibly (Dec 27). */
  halfExtentZ?: number;
  /** Stages whose ground is offset from origin (world path, snow)
      need the rectangle centred on the ground, not on 0. */
  centerZ?: number;
  height?: number;
}

// Invisible play-area bounds so a kid can never fall out of a stage.
export function BoundaryWalls({ halfExtent, halfExtentZ, centerZ = 0, height = 6 }: BoundaryWallsProps) {
  const depth = halfExtentZ ?? halfExtent;
  const thickness = 1;
  const spanX = halfExtent * 2 + thickness * 2;
  const spanZ = depth * 2 + thickness * 2;
  const walls: Array<readonly [number, number, number, number, number, number]> = [
    [0, height / 2, centerZ - depth, spanX / 2, height / 2, thickness / 2],
    [0, height / 2, centerZ + depth, spanX / 2, height / 2, thickness / 2],
    [-halfExtent, height / 2, centerZ, thickness / 2, height / 2, spanZ / 2],
    [halfExtent, height / 2, centerZ, thickness / 2, height / 2, spanZ / 2],
  ];
  return (
    <RigidBody type="fixed" colliders={false}>
      {walls.map((wall, index) => (
        <CuboidCollider
          key={index}
          position={[wall[0], wall[1], wall[2]]}
          args={[wall[3], wall[4], wall[5]]}
        />
      ))}
    </RigidBody>
  );
}

interface LogProps {
  position: readonly [number, number, number];
  length?: number;
}

// Fallen log to jump over. Visual cylinder is 0.84 m tall; collider
// top is a forgiving 0.5 m so one normal kid jump (apex ~1.1 m)
// clears it easily, even jumping late from against the log.
export function Log({ position, length = 5.4 }: LogProps) {
  const visualRadius = 0.42;
  const colliderHeight = 0.5;
  const colliderDepth = 0.7;
  return (
    <RigidBody type="fixed" colliders={false} position={[position[0], 0, position[2]]}>
      <CuboidCollider args={[length / 2, colliderHeight / 2, colliderDepth / 2]} position={[0, colliderHeight / 2, 0]} friction={0} />
      <mesh castShadow receiveShadow position={[0, visualRadius, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[visualRadius, visualRadius, length, 12]} />
        <meshStandardMaterial color="#7a4a28" roughness={0.9} />
      </mesh>
    </RigidBody>
  );
}
