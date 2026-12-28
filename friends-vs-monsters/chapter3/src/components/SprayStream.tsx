import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { input, playerPosition } from "../input";

const DROPLET_COUNT = 26;

interface SprayStreamProps {
  target: RefObject<THREE.Vector3>;
  targetHeight: number;
}

// Visible elephant water stream while SPRAY is held, so the button
// never feels dead (Bujji Dec 27: "level 2 fight with no fight
// buttons"). Droplets arc from beside the player to the monster.
export function SprayStream({ target, targetHeight }: SprayStreamProps) {
  const group = useRef<THREE.Group>(null);
  const droplets = useRef<Array<THREE.Mesh | null>>([]);
  const tube = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const spraying = input.sprayHeld;
    if (group.current) group.current.visible = spraying;
    if (!spraying || !target.current) return;
    const now = performance.now() / 1000;
    const start = new THREE.Vector3(playerPosition.x, playerPosition.y + 1.05, playerPosition.z - 0.15);
    const end = new THREE.Vector3(target.current.x, targetHeight, target.current.z);
    if (tube.current) {
      const mid = start.clone().add(end).multiplyScalar(0.5);
      mid.y += 0.28;
      tube.current.position.copy(mid);
      const direction = end.clone().sub(start);
      tube.current.scale.set(1, direction.length(), 1);
      tube.current.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0), direction.normalize(),
      );
    }
    droplets.current.forEach((droplet, index) => {
      if (!droplet) return;
      const t = ((index / DROPLET_COUNT + now * 1.6) % 1 + 1) % 1;
      droplet.position.lerpVectors(start, end, t);
      droplet.position.y += Math.sin(t * Math.PI) * 0.55;
      droplet.position.x += Math.sin(now * 22 + index * 2.4) * 0.09 * t;
      const scale = 0.7 + t * 0.9;
      droplet.scale.set(scale, scale, scale);
    });
  });

  return (
    <group ref={group} visible={false}>
      <mesh ref={tube}>
        <cylinderGeometry args={[0.09, 0.16, 1, 10]} />
        <meshStandardMaterial color="#7fd4f7" emissive="#3d9bd6" emissiveIntensity={0.7} transparent opacity={0.55} roughness={0.2} />
      </mesh>
      {Array.from({ length: DROPLET_COUNT }, (_, index) => (
        <mesh key={index} ref={(mesh) => { droplets.current[index] = mesh; }}>
          <sphereGeometry args={[0.17, 10, 8]} />
          <meshStandardMaterial color="#7fd4f7" emissive="#3d9bd6" emissiveIntensity={0.7} transparent opacity={0.9} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}
