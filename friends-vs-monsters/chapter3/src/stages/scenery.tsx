import { MODEL_PATHS } from "../constants";
import { Model } from "../components/Model";
import { Block } from "../components/Terrain";

export function Trees({ spots }: { spots: ReadonlyArray<readonly [number, number]> }) {
  return (
    <>
      {spots.map(([x, z], index) => (
        <Model key={index} url={MODEL_PATHS.tree} heightMeters={4.6} position={[x, 0, z]} rotationY={index * 1.7} />
      ))}
    </>
  );
}

export function SignPost({ position, color = "#8a5a33" }: { position: readonly [number, number, number]; color?: string }) {
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh castShadow position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 1.8, 8]} />
        <meshStandardMaterial color="#6b4423" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0, 1.65, 0]}>
        <boxGeometry args={[1.7, 0.5, 0.09]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  );
}

export function WallRun({ from, to, height = 3, color = "#d8cfc0" }: {
  from: readonly [number, number];
  to: readonly [number, number];
  height?: number;
  color?: string;
}) {
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  return (
    <Block
      size={[0.35, height, length]}
      color={color}
      position={[(from[0] + to[0]) / 2, height / 2, (from[1] + to[1]) / 2]}
      rotationY={angle}
    />
  );
}
