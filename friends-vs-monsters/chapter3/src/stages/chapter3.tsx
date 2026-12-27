import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { MODEL_PATHS, INTERACT_RADIUS } from "../constants";
import { playerPosition } from "../input";
import { useGameStore, type Interactable } from "../store";
import { AnimalModel } from "../components/AnimalModel";
import { Interactables } from "../components/Interactables";
import { Model } from "../components/Model";
import { Block, BoundaryWalls, Ground } from "../components/Terrain";
import { SignPost, WallRun } from "./scenery";

// Chapter 3, designed by Bujji Dec 26, 2026 (see CONTEXT.md).
// Objectives match each step, in Bujji's words where he gave them:
// "You add the objectives that matches the game."
export const CH3_OBJECTIVES: readonly string[] = [
  "Ride the sled boat to Gummy's house.",
  "Follow Gummy's tour.",
  "Run upstairs and search the rooms.",
  "Escape through the window.",
  "Parkour with the truck. Follow Gummy driving.",
  "Find a Calvin Moore potion.",
  "Find the screwdriver.",
  "Open the vent.",
  "Take the Calvin Moore potion.",
  "Use the potion on the ice cream truck.",
  "Find your parents in the abandoned building.",
  "Chapter 3 complete. Chapter 4 is locked. Bujji designs it next.",
];

const store = useGameStore;

function useChapter3Objective(step: number): void {
  useEffect(() => {
    store.getState().setObjective(CH3_OBJECTIVES[step] ?? "");
  }, [step]);
}

function advanceTo(step: number): void {
  store.getState().patchSave({ ch3Step: step });
}

/* ---------------- Shaped props (no licensed model; see MANIFEST) ---------------- */

function SledBoat({ position }: { position: readonly [number, number, number] }) {
  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh castShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[1.6, 0.5, 3.2]} />
        <meshStandardMaterial color="#b03a3a" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 0.75, -1.2]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[1.6, 0.9, 0.25]} />
        <meshStandardMaterial color="#d9a441" roughness={0.7} />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} castShadow position={[x, 0.08, 0]}>
          <boxGeometry args={[0.14, 0.14, 3.8]} />
          <meshStandardMaterial color="#8a5a33" roughness={0.8} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 1.5, 0.4]}>
        <cylinderGeometry args={[0.06, 0.06, 1.9, 8]} />
        <meshStandardMaterial color="#6b4423" roughness={0.9} />
      </mesh>
      <mesh castShadow position={[0.45, 1.8, 0.4]}>
        <boxGeometry args={[0.9, 1.1, 0.06]} />
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
    </group>
  );
}

function IceCreamTruck({ position, splashed = false, rotationY = 0 }: {
  position: readonly [number, number, number];
  splashed?: boolean;
  rotationY?: number;
}) {
  const bodyColor = splashed ? "#f7c8e0" : "#ffffff";
  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotationY, splashed ? 0.06 : 0]}>
      <mesh castShadow position={[0, 1.7, -0.8]}>
        <boxGeometry args={[2.4, 2.2, 4.2]} />
        <meshStandardMaterial color={bodyColor} roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 1.15, 2.2]}>
        <boxGeometry args={[2.2, 1.3, 1.6]} />
        <meshStandardMaterial color="#7fd4e8" roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 1.75, 2.35]}>
        <boxGeometry args={[2.0, 0.7, 1.1]} />
        <meshStandardMaterial color="#2c4a66" roughness={0.3} />
      </mesh>
      <mesh castShadow position={[0, 3.35, -0.8]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.55, 1.3, 12]} />
        <meshStandardMaterial color="#d9a441" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 4.05, -0.8]}>
        <sphereGeometry args={[0.62, 16, 12]} />
        <meshStandardMaterial color={splashed ? "#ff8fc7" : "#ffb3d9"} roughness={0.55} />
      </mesh>
      {([[-1.05, 1.9], [1.05, 1.9], [-1.05, -1.9], [1.05, -1.9]] as const).map(([x, z], index) => (
        <mesh key={index} castShadow position={[x, 0.45, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.45, 0.45, 0.3, 14]} />
          <meshStandardMaterial color="#26313a" roughness={0.9} />
        </mesh>
      ))}
      {splashed && ([[-1.4, 2.6, 0.5], [1.3, 3.1, -1.6], [0.4, 2.2, 1.8]] as const).map(([x, y, z], index) => (
        <mesh key={index} position={[x, y, z]}>
          <sphereGeometry args={[0.42, 12, 10]} />
          <meshStandardMaterial color="#ff8fc7" roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function PineTree({ position }: { position: readonly [number, number] }) {
  return (
    <group position={[position[0], 0, position[1]]}>
      <mesh castShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.18, 0.24, 1.4, 8]} />
        <meshStandardMaterial color="#6b4423" roughness={0.95} />
      </mesh>
      {[1.9, 2.9, 3.8].map((y, index) => (
        <mesh key={y} castShadow position={[0, y, 0]}>
          <coneGeometry args={[1.5 - index * 0.35, 1.9, 10]} />
          <meshStandardMaterial color="#2e6b4f" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 4.55, 0]}>
        <sphereGeometry args={[0.32, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={1} />
      </mesh>
    </group>
  );
}

function Person({ position, color, rotationY = 0 }: {
  position: readonly [number, number, number];
  color: string;
  rotationY?: number;
}) {
  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[0, 0.85, 0]}>
        <capsuleGeometry args={[0.34, 0.85, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.3, 14, 12]} />
        <meshStandardMaterial color="#f2c49b" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Gummy({ position, walking }: {
  position: readonly [number, number, number];
  walking: boolean;
}) {
  return (
    <group position={[position[0], position[1], position[2]]}>
      <AnimalModel url={MODEL_PATHS.penguin} heightMeters={0.95} walking={walking} />
    </group>
  );
}

function Marker({ position, color = "#ffd166" }: {
  position: readonly [number, number, number];
  color?: string;
}) {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (ring.current) {
      const pulse = 1 + Math.sin(performance.now() / 280) * 0.16;
      ring.current.scale.set(pulse, pulse, pulse);
    }
  });
  return (
    <mesh ref={ring} position={[position[0], position[1] + 0.12, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.75, 1.0, 28]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} />
    </mesh>
  );
}

/* ---------------- Snow + Gummy's house (steps 0-3) ---------------- */

const TOUR_WAYPOINTS: ReadonlyArray<readonly [number, number, number]> = [
  [-4.5, 0, -16], [4.5, 0, -17], [0, 0, -21],
];
const ROOM_WAYPOINTS: ReadonlyArray<readonly [number, number, number]> = [
  [-5, 3.2, -20], [0, 3.2, -22], [5, 3.2, -20],
];
const GUMMY_TOUR_SPEED = 0.85; // gentle pace: tour takes about 20 seconds
const MARKER_REACH_METERS = 1.7;

export function SnowStage() {
  const step = useGameStore((state) => state.save.ch3Step);
  useChapter3Objective(step);
  const [tourIndex, setTourIndex] = useState(0);
  const [roomIndex, setRoomIndex] = useState(0);
  const gummyGroup = useRef<THREE.Group>(null);
  const gummyPos = useRef(new THREE.Vector3(0, 0, -13.5));
  const [gummyWalking, setGummyWalking] = useState(false);

  useFrame((_, delta) => {
    // Gummy leads the tour waypoint to waypoint; player follows.
    if (step === 1 && tourIndex < TOUR_WAYPOINTS.length) {
      const target = TOUR_WAYPOINTS[tourIndex];
      if (target) {
        const goal = new THREE.Vector3(target[0], 0, target[2]);
        const distance = gummyPos.current.distanceTo(goal);
        if (distance > 0.25) {
          gummyPos.current.lerp(goal, Math.min(1, (GUMMY_TOUR_SPEED * delta) / distance));
          if (!gummyWalking) setGummyWalking(true);
        } else if (gummyWalking) setGummyWalking(false);
        const dx = playerPosition.x - target[0];
        const dz = playerPosition.z - target[2];
        if (Math.hypot(dx, dz) < MARKER_REACH_METERS && distance < 1.2) {
          if (tourIndex + 1 >= TOUR_WAYPOINTS.length) {
            store.getState().showToast("Ding dong. Someone is at the door.");
            advanceTo(2);
          } else {
            setTourIndex(tourIndex + 1);
            store.getState().showToast("Gummy: and this room is my favourite.");
          }
        }
      }
    }
    if (gummyGroup.current) gummyGroup.current.position.copy(gummyPos.current);
    // Upstairs room search: reach each room marker.
    if (step === 2 && roomIndex < ROOM_WAYPOINTS.length) {
      const target = ROOM_WAYPOINTS[roomIndex];
      if (target) {
        const dx = playerPosition.x - target[0];
        const dz = playerPosition.z - target[2];
        if (Math.hypot(dx, dz) < MARKER_REACH_METERS && playerPosition.y > 2.4) {
          if (roomIndex + 1 >= ROOM_WAYPOINTS.length) {
            store.getState().showToast("A window. That is the way out.");
            advanceTo(3);
          } else {
            setRoomIndex(roomIndex + 1);
            store.getState().showToast("Not this room. Keep searching.");
          }
        }
      }
    }
  });

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [];
    if (step === 0) {
      list.push({
        id: "sled-boat", label: "Ride the sled boat", position: [0, 0, 9], radius: INTERACT_RADIUS,
        onUse: () => {
          advanceTo(1);
          store.getState().showToast("Wheee. Sled boat through the snow to Gummy's house.");
          store.getState().goToStage("snow", [0, 1.2, -11.5], 0);
        },
      });
    }
    if (step === 3) {
      list.push({
        id: "window-escape", label: "Escape through the window", position: [6.8, 3.2, -22], radius: 3.8,
        onUse: () => {
          advanceTo(4);
          store.getState().showToast("Out the window. Gummy is starting the ice cream truck.");
          store.getState().goToStage("truck", [0, 1.2, 14], 0);
        },
      });
    }
    return list;
  }, [step]);

  const tourTarget = TOUR_WAYPOINTS[Math.min(tourIndex, TOUR_WAYPOINTS.length - 1)];
  const roomTarget = ROOM_WAYPOINTS[Math.min(roomIndex, ROOM_WAYPOINTS.length - 1)];

  return (
    <>
      <Ground size={[44, 56]} color="#eef4fa" position={[0, 0, -6]} />
      <Block size={[3.4, 0.08, 30]} color="#cfe0ee" position={[0, 0.04, 2]} />
      <SledBoat position={[0, 0, 9]} />
      <SignPost position={[3.2, 0, 11]} color="#38618c" />
      {([[-8, 6], [8, 2], [-10, -4], [10, -8], [-8, -12], [9, -13]] as const).map(([x, z], index) => (
        <PineTree key={index} position={[x, z]} />
      ))}
      {/* Gummy's house: open dollhouse, two floors, stairs on the left */}
      <WallRun from={[-8, -24]} to={[8, -24]} height={6.8} color="#f3e2c7" />
      <WallRun from={[-8, -24]} to={[-8, -12]} height={6.8} color="#eed9ba" />
      <WallRun from={[8, -24]} to={[8, -12]} height={6.8} color="#eed9ba" />
      <WallRun from={[-8, -12]} to={[-1.6, -12]} height={3.2} color="#f3e2c7" />
      <WallRun from={[1.6, -12]} to={[8, -12]} height={3.2} color="#f3e2c7" />
      <Block size={[17, 0.5, 13]} color="#b03a3a" position={[0, 7.1, -18]} />
      {/* Upper floor with stairwell gap on the left */}
      <Block size={[11.5, 0.35, 12]} color="#c9a06b" position={[2.2, 3.05, -18]} />
      <Block size={[4.4, 0.35, 5]} color="#c9a06b" position={[-5.8, 3.05, -21.5]} />
      {/* Stairs: gentle steps up the left wall */}
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <Block
          key={index}
          size={[2.6, 0.55 + index * 0.53, 1.5]}
          color="#a97c50"
          position={[-6.2, (0.55 + index * 0.53) / 2, -13.6 - index * 1.15]}
        />
      ))}
      {/* Furniture hints: sofa, table, beds */}
      <Block size={[3.4, 0.9, 1.2]} color="#38618c" position={[4.5, 0.45, -16]} />
      <Block size={[2.4, 0.8, 1.4]} color="#8a5a33" position={[-4.5, 0.4, -16]} />
      <Block size={[2.6, 0.7, 1.6]} color="#7a5aa0" position={[-5, 3.6, -21]} />
      <Block size={[2.6, 0.7, 1.6]} color="#3f9e8c" position={[5, 3.6, -21]} />
      {/* Window frame upstairs right */}
      <Block size={[0.25, 2.0, 2.2]} color="#7fd4e8" position={[7.8, 4.6, -22]} />
      <group ref={gummyGroup}>
        <Gummy position={[0, 0, 0]} walking={gummyWalking} />
      </group>
      {step >= 2 && (
        <>
          <Person position={[0, 0, -9.5]} color="#e0684a" rotationY={Math.PI} />
          <IceCreamTruck position={[4.5, 0, -7]} rotationY={0.4} />
        </>
      )}
      {step === 1 && tourTarget && <Marker position={tourTarget} />}
      {step === 2 && roomTarget && <Marker position={roomTarget} color="#7fd4e8" />}
      {step === 3 && <Marker position={[6.8, 3.2, -22]} color="#57b368" />}
      <BoundaryWalls halfExtent={22} halfExtentZ={28} centerZ={-6} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Truck parkour (step 4) ---------------- */

const PARKOUR_PLATFORMS: ReadonlyArray<readonly [number, number, number]> = [
  [0, 0.6, 10], [-2.5, 1.3, 5], [2.5, 2.0, 0], [-2.5, 2.7, -5],
  [2.5, 3.4, -10], [0, 4.1, -15], [0, 4.1, -20],
];
const TRUCK_DRIVE_SPEED = 2.2;

export function TruckStage() {
  const step = useGameStore((state) => state.save.ch3Step);
  useChapter3Objective(step);
  const truckGroup = useRef<THREE.Group>(null);
  const truckZ = useRef(12);
  const checkpoint = useRef<readonly [number, number, number]>([0, 1.6, 10]);
  const respawnCooldown = useRef(0);

  useFrame((_, delta) => {
    truckZ.current -= TRUCK_DRIVE_SPEED * delta;
    if (truckZ.current < -22) truckZ.current = 12;
    if (truckGroup.current) truckGroup.current.position.set(5.5, 0, truckZ.current);
    // Gentle fall: respawn on the last platform, no punishment.
    for (const platform of PARKOUR_PLATFORMS) {
      if (Math.abs(playerPosition.z - platform[2]) < 1.6 && playerPosition.y > platform[1]) {
        checkpoint.current = [platform[0], platform[1] + 1.2, platform[2]];
      }
    }
    respawnCooldown.current -= delta;
    if (playerPosition.y < 0.45 && playerPosition.z < 8 && respawnCooldown.current <= 0) {
      respawnCooldown.current = 2;
      store.getState().showToast("Soft snow landing. Back on the truck route.");
      store.getState().goToStage("truck", checkpoint.current, 0);
    }
  });

  const items = useMemo<Interactable[]>(() => [{
    id: "truck-finish", label: "Arrive at the police station", position: [0, 4.1, -20], radius: 3.8,
    onUse: () => {
      advanceTo(5);
      store.getState().showToast("Police station. The Calvin Moore potion is in here somewhere.");
      store.getState().goToStage("police", [0, 1.2, 10], 0);
    },
  }], []);

  return (
    <>
      <Ground size={[30, 56]} color="#eef4fa" position={[0, 0, -4]} />
      <Block size={[7, 0.08, 52]} color="#5a6b78" position={[5.5, 0.04, -4]} />
      {PARKOUR_PLATFORMS.map(([x, y, z], index) => (
        <Block key={index} size={[3.2, 0.5, 3.2]} color={index % 2 ? "#7fd4e8" : "#ffd166"} position={[x, y, z]} />
      ))}
      <group ref={truckGroup}>
        <IceCreamTruck position={[0, 0, 0]} />
        <Gummy position={[0, 1.15, 2.2]} walking={false} />
      </group>
      <SignPost position={[-3.5, 0, -20]} color="#38618c" />
      <Marker position={[0, 4.1, -20]} color="#57b368" />
      {([[-9, 8], [-10, -6], [11, -14], [-9, -18]] as const).map(([x, z], index) => (
        <PineTree key={index} position={[x, z]} />
      ))}
      <BoundaryWalls halfExtent={15} halfExtentZ={28} centerZ={-4} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Police station + potion (steps 5-9) ---------------- */

export function PoliceStage() {
  const step = useGameStore((state) => state.save.ch3Step);
  useChapter3Objective(step);
  const [splashed, setSplashed] = useState(step >= 10);

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [];
    if (step === 5) {
      list.push({
        id: "vent-locked", label: "Look in the vent", position: [-6, 1.6, -9.6], radius: INTERACT_RADIUS,
        onUse: () => {
          store.getState().showToast("The Calvin Moore potion is in the vent. It needs a screwdriver.");
          advanceTo(6);
        },
      });
    }
    if (step === 6) {
      list.push({
        id: "screwdriver", label: "Sneak the screwdriver", position: [4.5, 0.8, -4], radius: INTERACT_RADIUS,
        onUse: () => {
          store.getState().showToast("Got it. The policeman is still asleep. Zzz.");
          advanceTo(7);
        },
      });
    }
    if (step === 7) {
      list.push({
        id: "vent-open", label: "Open the vent", position: [-6, 1.6, -9.6], radius: INTERACT_RADIUS,
        onUse: () => {
          store.getState().showToast("Vent open. There it is, glowing.");
          advanceTo(8);
        },
      });
    }
    if (step === 8) {
      list.push({
        id: "potion", label: "Take the Calvin Moore potion", position: [-6, 1.6, -9.6], radius: INTERACT_RADIUS,
        onUse: () => {
          store.getState().showToast("Calvin Moore potion in hand. To the truck.");
          advanceTo(9);
        },
      });
    }
    if (step === 9) {
      list.push({
        id: "potion-truck", label: "Use the potion on the truck", position: [0, 0, 16], radius: 4.2,
        onUse: () => {
          setSplashed(true);
          advanceTo(10);
          store.getState().showToast("Poof. Strawberry splash. The ice cream truck is done.");
        },
      });
    }
    if (step >= 10) {
      list.push({
        id: "to-building", label: "Go to the abandoned building", position: [0, 0, 20], radius: INTERACT_RADIUS,
        onUse: () => store.getState().goToStage("building", [0, 1.2, 12], 0),
      });
    }
    return list;
  }, [step]);

  return (
    <>
      <Ground size={[34, 48]} color="#dfe8f2" position={[0, 0, 2]} />
      {/* Station: open dollhouse front, sign, desks, cells */}
      <WallRun from={[-9, -11]} to={[9, -11]} height={5} color="#c7d6e8" />
      <WallRun from={[-9, -11]} to={[-9, 2]} height={5} color="#b9cbdf" />
      <WallRun from={[9, -11]} to={[9, 2]} height={5} color="#b9cbdf" />
      <WallRun from={[-9, 2]} to={[-2, 2]} height={5} color="#c7d6e8" />
      <WallRun from={[2, 2]} to={[9, 2]} height={5} color="#c7d6e8" />
      <Block size={[19, 0.6, 14.5]} color="#38618c" position={[0, 5.3, -4.5]} />
      <SignPost position={[0, 0, 5]} color="#38618c" />
      <Block size={[4.2, 1.0, 1.6]} color="#8a5a33" position={[-3.5, 0.5, -5]} />
      <Block size={[4.2, 1.0, 1.6]} color="#8a5a33" position={[4.5, 0.5, -6.5]} />
      {/* Sleeping policeman at his desk, screwdriver in hand */}
      <group position={[4.5, 0, -4]} rotation={[0, Math.PI, 0]}>
        <Person position={[0, 0.15, 0]} color="#2c4a8c" />
        <mesh castShadow position={[0.55, 1.05, 0.25]} rotation={[0, 0, 1.2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.55, 8]} />
          <meshStandardMaterial color="#e05252" roughness={0.5} />
        </mesh>
      </group>
      {/* Vent on the back wall; potion glows once open */}
      <Block size={[1.8, 1.4, 0.25]} color="#8a9aa6" position={[-6, 2.2, -10.7]} />
      {step >= 8 && (
        <group position={[-6, 1.7, -10.2]}>
          <mesh>
            <sphereGeometry args={[0.34, 14, 12]} />
            <meshStandardMaterial color="#9be15d" emissive="#5da83a" emissiveIntensity={0.9} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.11, 0.14, 0.35, 10]} />
            <meshStandardMaterial color="#6b4423" roughness={0.8} />
          </mesh>
          <pointLight color="#9be15d" intensity={9} distance={7} />
        </group>
      )}
      <IceCreamTruck position={[0, 0, 16]} splashed={splashed} rotationY={Math.PI} />
      <Gummy position={[2.6, 0, 13.5]} walking={false} />
      {step === 5 && <Marker position={[-6, 0, -9]} />}
      {step === 6 && <Marker position={[4.5, 0, -4]} />}
      {step >= 7 && step <= 8 && <Marker position={[-6, 0, -9]} />}
      {step === 9 && <Marker position={[0, 0, 16]} color="#ff8fc7" />}
      {step >= 10 && <Marker position={[0, 0, 20]} color="#57b368" />}
      <BoundaryWalls halfExtent={17} halfExtentZ={24} centerZ={2} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Abandoned building: find parents (steps 10-11) ---------------- */

export function BuildingStage() {
  const step = useGameStore((state) => state.save.ch3Step);
  useChapter3Objective(step);

  const items = useMemo<Interactable[]>(() => {
    if (step >= 11) {
      return [{
        id: "ch3-home", label: "Go home", position: [0, 0, 10], radius: INTERACT_RADIUS,
        onUse: () => store.getState().goToStage("home", [0, 1.2, 6], 0),
      }];
    }
    return [{
      id: "parents", label: "Found them. Mum and Dad", position: [0, 0, -14], radius: 4.2,
      onUse: () => {
        advanceTo(11);
        store.getState().patchSave({ ch3Done: true, ch3Step: 11 });
        store.getState().showToast("Found them. Chapter 3 complete. Chapter 4 is locked until Bujji designs it.");
      },
    }];
  }, [step]);

  return (
    <>
      <Ground size={[36, 44]} color="#cfd6cf" position={[0, 0, -2]} />
      <WallRun from={[-10, -18]} to={[10, -18]} height={7} color="#9aa39c" />
      <WallRun from={[-10, -18]} to={[-10, -2]} height={7} color="#8d968f" />
      <WallRun from={[10, -18]} to={[10, -2]} height={5.5} color="#8d968f" />
      <WallRun from={[-10, -2]} to={[-2, -2]} height={4} color="#9aa39c" />
      <WallRun from={[2, -2]} to={[10, -2]} height={4} color="#9aa39c" />
      <Block size={[6, 0.5, 8]} color="#7d857e" position={[-6, 6.8, -13]} />
      <Block size={[3, 1.4, 2]} color="#7d857e" position={[-5, 0.7, -8]} />
      <Block size={[2.4, 1.0, 1.8]} color="#8d968f" position={[5.5, 0.5, -10]} />
      <Block size={[1.8, 2.4, 0.8]} color="#6e776f" position={[7, 1.2, -15]} />
      <Model url={MODEL_PATHS.tree} heightMeters={5} position={[-8, 0, 4]} />
      <Model url={MODEL_PATHS.tree} heightMeters={4.4} position={[8.5, 0, 2]} rotationY={2.1} />
      {/* Bujji's parents, waiting together */}
      <Person position={[-0.8, 0, -14]} color="#38618c" />
      <Person position={[0.8, 0, -14]} color="#b03a6e" />
      <Gummy position={[2.4, 0, -12.5]} walking={false} />
      {step < 11 && <Marker position={[0, 0, -14]} color="#57b368" />}
      <BoundaryWalls halfExtent={18} halfExtentZ={22} centerZ={-2} />
      <Interactables items={items} />
    </>
  );
}
