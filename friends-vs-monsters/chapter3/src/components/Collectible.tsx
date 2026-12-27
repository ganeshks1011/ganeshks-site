import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { MAGNET_COLLECT_RADIUS, MAGNET_RADIUS } from "../constants";
import { playerPosition } from "../input";

interface CollectibleProps {
  id: number;
  home: readonly [number, number, number];
  color: string;
  collected: boolean;
  onCollect: (id: number) => void;
}

// Magnetic pickup: drifts toward the player inside MAGNET_RADIUS,
// collected on contact. Forgiving for small hands.
export function Collectible({ id, home, color, collected, onCollect }: CollectibleProps) {
  const group = useRef<THREE.Group>(null);
  const position = useRef(new THREE.Vector3(home[0], home[1], home[2]));
  const [gone, setGone] = useState(false);

  useFrame(({ clock }, delta) => {
    if (collected || gone || !group.current) return;
    const player = new THREE.Vector3(playerPosition.x, playerPosition.y + 0.8, playerPosition.z);
    const distance = position.current.distanceTo(player);
    if (distance < MAGNET_COLLECT_RADIUS) {
      setGone(true);
      onCollect(id);
      return;
    }
    if (distance < MAGNET_RADIUS) {
      const pull = 6.5 * delta;
      position.current.lerp(player, Math.min(1, pull / Math.max(distance, 0.01)));
    } else {
      position.current.lerp(new THREE.Vector3(home[0], home[1], home[2]), Math.min(1, delta * 2));
    }
    group.current.position.copy(position.current);
    group.current.position.y += Math.sin(clock.elapsedTime * 2.4 + id) * 0.12;
    group.current.rotation.y += delta * 2.2;
  });

  if (collected || gone) return null;
  return (
    <group ref={group} position={[home[0], home[1], home[2]]}>
      <mesh castShadow>
        <icosahedronGeometry args={[0.34, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} roughness={0.25} metalness={0.35} />
      </mesh>
      <pointLight color={color} intensity={2.2} distance={4} />
    </group>
  );
}
