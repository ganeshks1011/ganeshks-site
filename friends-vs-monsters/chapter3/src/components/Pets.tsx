import { useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  MODEL_PATHS, PET_FLY_HEIGHT, PET_FOLLOW_OFFSETS, type PetId,
} from "../constants";
import { playerFacing, playerPosition } from "../input";
import { useGameStore } from "../store";
import { AnimalModel } from "./AnimalModel";
import { ProceduralPet } from "./ProceduralPet";

const PET_HEIGHTS: Record<PetId, number> = {
  cat: 0.68, dog: 0.78, owl: 0.45, penguin: 0.72, fish: 0.5, coati: 0.55, dragon: 0.9,
};
const ELEPHANT_HEIGHT_METERS = 1.2; // baby elephant shoulder height
const FOLLOW_LERP_PER_SECOND = 3.2;
const WALKING_SPEED_MIN = 0.35;

interface FollowerProps {
  petId?: PetId | "elephant";
  url: string;
  heightMeters: number;
  offset: readonly [number, number];
  flyHeight: number;
}

// One pet following in formation. No collider: pets never block the
// player (v10 movement lesson). Capsule colliders live on shop pens.
function Follower({ petId, url, heightMeters, offset, flyHeight }: FollowerProps) {
  const group = useRef<THREE.Group>(null);
  const current = useRef(new THREE.Vector3(playerPosition.x, flyHeight, playerPosition.z));
  const [walking, setWalking] = useState(false);

  useFrame((_, delta) => {
    if (!group.current) return;
    const yaw = playerFacing.yaw;
    const target = new THREE.Vector3(
      playerPosition.x + offset[0] * Math.cos(yaw) + offset[1] * Math.sin(yaw),
      flyHeight,
      playerPosition.z - offset[0] * Math.sin(yaw) + offset[1] * Math.cos(yaw),
    );
    const before = current.current.clone();
    current.current.lerp(target, Math.min(1, delta * FOLLOW_LERP_PER_SECOND));
    const speed = delta > 0 ? current.current.distanceTo(before) / delta : 0;
    const isWalking = speed > WALKING_SPEED_MIN;
    if (isWalking !== walking) setWalking(isWalking);
    group.current.position.copy(current.current);
    if (isWalking) {
      const direction = current.current.clone().sub(before);
      group.current.rotation.y = Math.atan2(direction.x, direction.z);
    }
  });

  return (
    <group ref={group}>
      {petId === "coati" || petId === "dragon" ? (
        <ProceduralPet pet={petId} walking={walking} />
      ) : (
        <AnimalModel url={url} heightMeters={heightMeters} walking={walking} />
      )}
    </group>
  );
}

// Elephant (once adopted) plus every owned pet, in every stage.
export function Pets() {
  const owned = useGameStore((state) => state.save.owned);
  const pets = useGameStore((state) => state.save.pets);
  const stage = useGameStore((state) => state.stage);
  if (stage === "title") return null;
  return (
    <>
      {owned && stage !== "shop" && (
        <Follower url={MODEL_PATHS.elephant} heightMeters={ELEPHANT_HEIGHT_METERS} offset={["snow", "truck", "police", "building"].includes(stage) ? [2.6, 0.7] : [1.9, -1.6]} flyHeight={0} />
      )}
      {pets.map((pet) => (
        <Follower
          key={pet}
          petId={pet}
          url={MODEL_PATHS[pet]}
          heightMeters={PET_HEIGHTS[pet]}
          offset={PET_FOLLOW_OFFSETS[pet]}
          flyHeight={PET_FLY_HEIGHT[pet] ?? 0}
        />
      ))}
    </>
  );
}

export { PET_HEIGHTS, ELEPHANT_HEIGHT_METERS };
