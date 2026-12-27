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
      <CuboidCollider args={[size[0] / 2, thickness / 2, size[1] / 2]} />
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
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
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
  height?: number;
}

// Invisible play-area bounds so a kid can never fall out of a stage.
export function BoundaryWalls({ halfExtent, height = 6 }: BoundaryWallsProps) {
  const thickness = 1;
  const span = halfExtent * 2 + thickness * 2;
  const walls: Array<readonly [number, number, number, number, number, number]> = [
    [0, height / 2, -halfExtent, span / 2, height / 2, thickness / 2],
    [0, height / 2, halfExtent, span / 2, height / 2, thickness / 2],
    [-halfExtent, height / 2, 0, thickness / 2, height / 2, span / 2],
    [halfExtent, height / 2, 0, thickness / 2, height / 2, span / 2],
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
