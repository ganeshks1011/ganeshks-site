import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { INTERACT_RADIUS, MODEL_PATHS } from "../constants";
import { input, playerFacing, playerPosition } from "../input";
import { useGameStore, type Interactable } from "../store";
import { Model } from "../components/Model";
import { SprayStream } from "../components/SprayStream";
import { Block, BoundaryWalls, Ground } from "../components/Terrain";
import { Interactables } from "../components/Interactables";
import { Trees, WallRun } from "./scenery";

// Chapter 4 "Park Clown", designed by Bujji Dec 28, 2026 (CONTEXT.md).
// Mom says go to the park. Dad and Mom use the bathroom, the clown
// monster kidnaps us to his house. Escape digging with a bomb, go to
// our car, get on the bad guys' spaceship, fly to Malta National
// Lake, kayak secretly, get spotted, chase the monsters around the
// world through buoys country to country, elephant sprays to slow
// them, catch the spaceship key. No jump scare: the clown walks in
// slowly, in plain sight. Cartoon boom only, nobody gets hurt.
export const CH4_OBJECTIVES: readonly string[] = [
  "Talk to Mom.",
  "Play: slide, then swings.",
  "Wait by the bathroom.",
  "Pick up the bomb.",
  "Dig with the bomb on the X.",
  "Crawl through the tunnel.",
  "Get in our car.",
  "Sneak up the spaceship ramp.",
  "Malta lake. Get in the kayak.",
  "Paddle secretly. Shhh.",
  "Chase them! Hold SPRAY.",
  "Catch the spaceship key.",
  "Chapter 4 complete!",
];

const store = useGameStore;
const MARKER_REACH_METERS = 2.0;

function useChapter4Objective(step: number): void {
  useEffect(() => {
    store.getState().setObjective(CH4_OBJECTIVES[step] ?? "");
  }, [step]);
}

function advanceTo(step: number): void {
  store.getState().patchSave({ ch4Step: step });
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
    <group>
      <mesh ref={ring} position={[position[0], position[1] + 0.12, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 1.05, 28]} />
        <meshBasicMaterial color={color} transparent opacity={0.95} />
      </mesh>
      <mesh position={[position[0], position[1] + 2.6 + Math.sin(performance.now() / 300) * 0.25, position[2]]}
        rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.42, 0.95, 12]} />
        <meshBasicMaterial color={color} />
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

// The Park Clown: big, colourful, silly-scary, never a jump scare.
// He walks in slowly where Bujji can see him coming.
function Clown({ position, rotationY = 0, dizzy = false }: {
  position: readonly [number, number, number];
  rotationY?: number;
  dizzy?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (group.current) {
      group.current.rotation.z = dizzy ? Math.sin(performance.now() / 160) * 0.14 : 0;
    }
  });
  return (
    <group ref={group} position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[0, 1.0, 0]}>
        <capsuleGeometry args={[0.48, 1.0, 6, 14]} />
        <meshStandardMaterial color="#e05252" roughness={0.75} />
      </mesh>
      <mesh castShadow position={[0, 1.05, 0.42]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#ffd166" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 1.45, 0.42]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color="#57b368" roughness={0.6} />
      </mesh>
      <mesh castShadow position={[0, 2.15, 0]}>
        <sphereGeometry args={[0.42, 16, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.65} />
      </mesh>
      <mesh castShadow position={[0, 2.12, 0.42]}>
        <sphereGeometry args={[0.15, 12, 10]} />
        <meshStandardMaterial color="#d92b2b" roughness={0.45} />
      </mesh>
      {([-0.16, 0.16] as const).map((x) => (
        <mesh key={x} position={[x, 2.3, 0.38]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#26313a" roughness={0.5} />
        </mesh>
      ))}
      {([-0.42, 0, 0.42] as const).map((x, index) => (
        <mesh key={x} castShadow position={[x, 2.52, 0]}>
          <sphereGeometry args={[0.24, 12, 10]} />
          <meshStandardMaterial color={["#ff8fc7", "#ffd166", "#7fd4e8"][index] ?? "#ffd166"} roughness={0.8} />
        </mesh>
      ))}
      <mesh castShadow position={[0, 2.86, 0]}>
        <coneGeometry args={[0.34, 0.72, 12]} />
        <meshStandardMaterial color="#38618c" roughness={0.7} />
      </mesh>
      {([-0.62, 0.62] as const).map((x) => (
        <group key={x} position={[x, 1.45, 0.1]} rotation={[0, 0, x > 0 ? -0.85 : 0.85]}>
          <mesh castShadow position={[0, -0.42, 0]}>
            <capsuleGeometry args={[0.16, 0.62, 5, 10]} />
            <meshStandardMaterial color="#38618c" roughness={0.75} />
          </mesh>
          <mesh castShadow position={[0, -0.92, 0]}>
            <sphereGeometry args={[0.24, 12, 10]} />
            <meshStandardMaterial color="#ffffff" roughness={0.65} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.98, 0.4]} rotation={[0.25, 0, Math.PI]}>
        <torusGeometry args={[0.2, 0.045, 8, 18, Math.PI]} />
        <meshStandardMaterial color="#d92b2b" roughness={0.55} />
      </mesh>
      {([-0.28, 0.28] as const).map((x) => (
        <mesh key={x} castShadow position={[x, 0.12, 0.22]}>
          <boxGeometry args={[0.34, 0.22, 0.78]} />
          <meshStandardMaterial color="#ffd166" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function MonsterBuddy({ position, color }: {
  position: readonly [number, number, number];
  color: string;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (group.current) {
      group.current.position.y = position[1] + Math.abs(Math.sin(performance.now() / 220)) * 0.22;
    }
  });
  return (
    <group ref={group} position={[position[0], position[1], position[2]]}>
      <mesh castShadow position={[0, 0.95, 0]}>
        <capsuleGeometry args={[0.46, 0.85, 6, 14]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 1.95, 0]}>
        <sphereGeometry args={[0.4, 16, 12]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {([-0.15, 0.15] as const).map((x) => (
        <mesh key={x} position={[x, 2.05, 0.36]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      ))}
      {([-0.24, 0.24] as const).map((x) => (
        <mesh key={x} castShadow position={[x, 2.42, 0]} rotation={[0, 0, x > 0 ? -0.35 : 0.35]}>
          <coneGeometry args={[0.13, 0.42, 8]} />
          <meshStandardMaterial color="#ffd166" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function TextLabel({ position, text, color = "#173042" }: {
  position: readonly [number, number, number];
  text: string;
  color?: string;
}) {
  return (
    <Html position={[position[0], position[1], position[2]]} center distanceFactor={16} occlude={false}
      style={{ pointerEvents: "none" }}>
      <div style={{
        background: "rgba(255,255,255,0.92)", color, padding: "5px 13px",
        borderRadius: 999, fontSize: 16, fontWeight: 800, whiteSpace: "nowrap",
        fontFamily: "system-ui, sans-serif", border: "2px solid rgba(23,48,66,0.25)",
      }}>
        {text}
      </div>
    </Html>
  );
}

/* ---------------- Park (steps 0-2) ---------------- */

const SLIDE_SPOT: readonly [number, number, number] = [-6, 0, -6];
const SWING_SPOT: readonly [number, number, number] = [6, 0, -8];
const BATHROOM_SPOT: readonly [number, number, number] = [0, 0, -17];
const CLOWN_WALK_SPEED = 1.7; // slow and visible: never a jump scare

export function ParkStage() {
  const step = useGameStore((state) => state.save.ch4Step);
  useChapter4Objective(step);
  const [played, setPlayed] = useState(0);
  const [clownNear, setClownNear] = useState(false);
  const clownGroup = useRef<THREE.Group>(null);
  useEffect(() => {
    if (step === 2 && clownNear) store.getState().setObjective("The clown grabbed us!");
  }, [step, clownNear]);
  const clownPos = useRef(new THREE.Vector3(11, 0, -20));

  useFrame((_, delta) => {
    if (step === 1) {
      const target = played === 0 ? SLIDE_SPOT : SWING_SPOT;
      if (Math.hypot(playerPosition.x - target[0], playerPosition.z - target[2]) < MARKER_REACH_METERS) {
        if (played === 0) {
          setPlayed(1);
          store.getState().showToast("Wheee, slide done. Now the swings.");
        } else {
          store.getState().showToast("Dad: bathroom break. Mom: wait right here, please.");
          advanceTo(2);
        }
      }
    }
    if (step === 2) {
      // Clown walks in from far away, in plain sight, squeaky shoes.
      const goal = new THREE.Vector3(2.6, 0, -16.4);
      const distance = clownPos.current.distanceTo(goal);
      if (distance > 0.3) {
        // Linear walk, not lerp: lerp tail made Bujji wait and wait.
        const stepMeters = Math.min(distance, CLOWN_WALK_SPEED * delta);
        clownPos.current.add(goal.clone().sub(clownPos.current).normalize().multiplyScalar(stepMeters));
      } else if (!clownNear) {
        setClownNear(true);
        store.getState().showToast("Squeak, squeak. The Park Clown is here. Oh no.");
      }
      if (clownGroup.current) clownGroup.current.position.copy(clownPos.current);
    }
  });

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [];
    if (step === 0) {
      list.push({
        id: "mom-park", action: "TALK", label: "Mom: go to the park. Let's go!", position: [-1.4, 0, 9],
        radius: INTERACT_RADIUS + 0.8,
        onUse: () => {
          store.getState().showToast("Mom: go to the park. Let's go! Dad: race you to the slide.");
          advanceTo(1);
        },
      });
    }
    if (step === 2 && clownNear) {
      list.push({
        id: "clown-kidnap", action: "HELP", label: "The clown grabs us. Oh no!", position: [2.6, 1.3, -16.4],
        radius: 4.6,
        onUse: () => {
          store.getState().showToast("The clown monster takes us to his house. Stay together, best friends.");
          advanceTo(3);
          store.getState().goToStage("clownhouse", [0, 1.2, 1.5], 0);
        },
      });
    }
    return list;
  }, [step, clownNear]);

  const parentsAtBathroom = step >= 2;
  return (
    <>
      <Ground size={[40, 48]} color="#69b96a" position={[0, 0, -4]} />
      <Block size={[4.4, 0.07, 40]} color="#e8d9ae" position={[0, 0.035, -4]} />
      
      {/* Slide */}
      <group position={[-6, 0, -6]}>
        <Block size={[0.9, 2.4, 0.9]} color="#38618c" position={[0, 1.2, -1.4]} />
        <mesh castShadow position={[0, 1.15, 0.7]} rotation={[0.62, 0, 0]}>
          <boxGeometry args={[0.95, 0.14, 3.6]} />
          <meshStandardMaterial color="#e05252" roughness={0.55} />
        </mesh>
      </group>
      {/* Swings */}
      <group position={[6, 0, -8]}>
        <Block size={[5.4, 0.22, 0.22]} color="#38618c" position={[0, 3.1, 0]} />
        {([-2.5, 2.5] as const).map((x) => (
          <Block key={x} size={[0.22, 3.2, 0.22]} color="#38618c" position={[x, 1.6, 0]} />
        ))}
        {([-1.3, 1.3] as const).map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 2.0, 0]}>
              <cylinderGeometry args={[0.035, 0.035, 2.2, 6]} />
              <meshStandardMaterial color="#8a9aa6" roughness={0.6} />
            </mesh>
            <Block size={[0.95, 0.12, 0.42]} color="#ffd166" position={[0, 0.85, 0]} />
          </group>
        ))}
      </group>
      {/* Bathroom building */}
      <group position={[0, 0, -21]}>
        <WallRun from={[-5, -3]} to={[5, -3]} height={3.6} color="#cfe0ee" />
        <WallRun from={[-5, -3]} to={[-5, 2]} height={3.6} color="#bdd2e4" />
        <WallRun from={[5, -3]} to={[5, 2]} height={3.6} color="#bdd2e4" />
        <WallRun from={[-5, 2]} to={[-1.2, 2]} height={3.6} color="#cfe0ee" />
        <WallRun from={[1.2, 2]} to={[5, 2]} height={3.6} color="#cfe0ee" />
        <Block size={[11, 0.45, 6.4]} color="#38618c" position={[0, 3.85, -0.5]} />
      </group>
      
      <Block size={[1.5, 2.7, 0.16]} color="#38618c" position={[-2.6, 1.35, -18.85]} />
      <Block size={[1.5, 2.7, 0.16]} color="#b03a6e" position={[2.6, 1.35, -18.85]} />
      <Trees spots={[[-11, 4], [11, 2], [-12, -10], [12, -13], [-9, -18], [10, -19]]} />
      {/* Mom and Dad: gate first, then into the bathroom */}
      {!parentsAtBathroom && (
        <>
          <Person position={[-1.4, 0, 9]} color="#b03a6e" rotationY={Math.PI} />
          <Person position={[1.4, 0, 9]} color="#38618c" rotationY={Math.PI} />
          <mesh castShadow position={[-1.4, 2.02, 9]}>
            <sphereGeometry args={[0.34, 12, 10]} />
            <meshStandardMaterial color="#3a2418" roughness={0.9} />
          </mesh>
          <mesh castShadow position={[1.4, 2.04, 9]}>
            <sphereGeometry args={[0.31, 12, 10]} />
            <meshStandardMaterial color="#14100d" roughness={0.9} />
          </mesh>
          <TextLabel position={[-1.4, 2.85, 9]} text="MOM" color="#8c2b52" />
          <TextLabel position={[1.4, 2.85, 9]} text="DAD" color="#24507a" />
        </>
      )}
      {parentsAtBathroom && (
        <>
          <Person position={[-1.8, 0, -20.5]} color="#b03a6e" />
          <Person position={[1.8, 0, -20.5]} color="#38618c" />
        </>
      )}
      {step === 0 && <Marker position={[-1.4, 0, 9]} color="#57b368" />}
      {step === 1 && <Marker position={played === 0 ? SLIDE_SPOT : SWING_SPOT} />}
      {step === 2 && (
        <>
          <Marker position={BATHROOM_SPOT} color="#2e86ab" />
          <group ref={clownGroup} position={[11, 0, -20]}>
            <Clown position={[0, 0, 0]} rotationY={0.25} />
          </group>
          {clownNear && <Marker position={[2.6, 0, -16.4]} color="#e05252" />}
        </>
      )}
      <BoundaryWalls halfExtent={20} halfExtentZ={24} centerZ={-4} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Clown house: bomb dig escape (steps 3-5) ---------------- */

export function ClownHouseStage() {
  const step = useGameStore((state) => state.save.ch4Step);
  useChapter4Objective(step);
  const [boom, setBoom] = useState(step >= 5);

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [];
    if (step === 3) {
      list.push({
        id: "bomb", action: "PICK UP", label: "Take the cartoon bomb", position: [-6.5, 0, -8],
        radius: INTERACT_RADIUS,
        onUse: () => {
          store.getState().showToast("Got the bomb. Digging time. Find the dirt X.");
          advanceTo(4);
        },
      });
    }
    if (step === 4) {
      list.push({
        id: "bomb-dig", action: "DIG", label: "Dig with the bomb here", position: [5.5, 0, -8],
        radius: INTERACT_RADIUS,
        onUse: () => {
          setBoom(true);
          store.getState().showToast("BOOM! Stars and dirt. A tunnel. Nobody hurt, just dusty.");
          advanceTo(5);
        },
      });
    }
    if (step >= 5) {
      list.push({
        id: "tunnel", action: "CRAWL", label: "Crawl through the tunnel", position: [5.5, 0, -8],
        radius: INTERACT_RADIUS + 0.6,
        onUse: () => {
          store.getState().showToast("Out! There is our car. Run, best friends.");
          advanceTo(6);
          store.getState().goToStage("spaceship", [0, 1.2, 13], 0);
        },
      });
    }
    return list;
  }, [step]);

  return (
    <>
      <Ground size={[32, 36]} color="#d9c8a8" position={[0, 0, -2]} />
      <WallRun from={[-10, -12]} to={[10, -12]} height={5.4} color="#e8b4c8" />
      <WallRun from={[-10, -12]} to={[-10, 4]} height={5.4} color="#dba3ba" />
      <WallRun from={[10, -12]} to={[10, 4]} height={5.4} color="#dba3ba" />
      <WallRun from={[-10, 4]} to={[-7.5, 4]} height={5.4} color="#e8b4c8" />
      <WallRun from={[7.5, 4]} to={[10, 4]} height={5.4} color="#e8b4c8" />
      
      {/* Barred window, bed, table, silly pictures */}
      <Block size={[2.6, 2.2, 0.18]} color="#7fd4e8" position={[-4, 3.1, -11.8]} />
      {([-4.8, -4, -3.2] as const).map((x) => (
        <Block key={x} size={[0.14, 2.2, 0.1]} color="#26313a" position={[x, 3.1, -11.62]} />
      ))}
      <Block size={[3.4, 0.7, 1.8]} color="#38618c" position={[-6, 0.35, -2]} />
      <Block size={[3.4, 0.3, 1.8]} color="#ff8fc7" position={[-6, 0.85, -2]} />
      <Block size={[2.6, 0.9, 1.5]} color="#8a5a33" position={[0, 0.45, -6]} />
      <Clown position={[7.6, 0, 1.5]} rotationY={0.5} />
      {/* Cartoon bomb in the corner */}
      {step === 3 && (
        <group position={[-6.5, 0, -8]}>
          <mesh castShadow position={[0, 0.55, 0]}>
            <sphereGeometry args={[0.55, 18, 14]} />
            <meshStandardMaterial color="#26313a" roughness={0.45} />
          </mesh>
          <mesh position={[0, 1.22, 0]} rotation={[0, 0, 0.5]}>
            <cylinderGeometry args={[0.06, 0.06, 0.55, 8]} />
            <meshStandardMaterial color="#d9a441" roughness={0.8} />
          </mesh>
          <mesh position={[0.18, 1.5, 0]}>
            <sphereGeometry args={[0.14, 10, 8]} />
            <meshStandardMaterial color="#ffd166" emissive="#ff9d2e" emissiveIntensity={1.4} />
          </mesh>
          <pointLight color="#ffd166" intensity={6} distance={6} position={[0, 1.6, 0]} />
        </group>
      )}
      {/* Dirt X, then the tunnel hole after the boom */}
      <group position={[5.5, 0, -8]}>
        <mesh receiveShadow position={[0, 0.06, 0]}>
          <cylinderGeometry args={[1.35, 1.5, 0.12, 20]} />
          <meshStandardMaterial color="#8a5a33" roughness={1} />
        </mesh>
        {!boom && [0.7, -0.7].map((rotation) => (
          <mesh key={rotation} position={[0, 0.16, 0]} rotation={[0, rotation, 0]}>
            <boxGeometry args={[1.9, 0.08, 0.34]} />
            <meshStandardMaterial color="#ffffff" roughness={0.8} />
          </mesh>
        ))}
        {boom && (
          <>
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[1.0, 1.0, 0.16, 20]} />
              <meshStandardMaterial color="#1d140d" roughness={1} />
            </mesh>
            {([[-1.3, 1.5, 0.4], [1.2, 1.9, -0.5], [0.2, 2.4, 0.9], [-0.7, 2.1, -1.0]] as const)
              .map(([x, y, z], index) => (
                <mesh key={index} position={[x, y, z]}>
                  <octahedronGeometry args={[0.3]} />
                  <meshStandardMaterial color="#ffd166" emissive="#d9a441" emissiveIntensity={0.8} />
                </mesh>
              ))}
            <TextLabel position={[0, 3.2, 0]} text="BOOM! TUNNEL" color="#8c2b52" />
          </>
        )}
      </group>
      {step >= 4 && !boom && <TextLabel position={[5.5, 2.6, -8]} text="DIG HERE" color="#8c2b52" />}
      {step === 3 && <Marker position={[-6.5, 0, -8]} />}
      {step >= 4 && <Marker position={[5.5, 0, -8]} color={step >= 5 ? "#57b368" : "#e05252"} />}
      <BoundaryWalls halfExtent={16} halfExtentZ={18} centerZ={-2} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Car + spaceship (steps 6-7) ---------------- */

function Car({ position, rotationY = 0 }: {
  position: readonly [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      <mesh castShadow position={[0, 0.62, 0]}>
        <boxGeometry args={[1.9, 0.72, 4.1]} />
        <meshStandardMaterial color="#2e86ab" roughness={0.45} />
      </mesh>
      <mesh castShadow position={[0, 1.22, -0.25]}>
        <boxGeometry args={[1.7, 0.62, 2.1]} />
        <meshStandardMaterial color="#bfe3f5" roughness={0.3} />
      </mesh>
      {([[-0.88, 1.35], [0.88, 1.35], [-0.88, -1.35], [0.88, -1.35]] as const).map(([x, z], index) => (
        <mesh key={index} castShadow position={[x, 0.38, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.26, 14]} />
          <meshStandardMaterial color="#26313a" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

const FLY_SECONDS = 3.2;

export function SpaceshipStage() {
  const step = useGameStore((state) => state.save.ch4Step);
  useChapter4Objective(step);
  const [flying, setFlying] = useState(false);
  const shipGroup = useRef<THREE.Group>(null);
  const flyElapsed = useRef(0);
  const flew = useRef(false);

  useFrame((_, delta) => {
    if (!flying || flew.current) return;
    flyElapsed.current += delta;
    if (shipGroup.current) {
      shipGroup.current.position.y = Math.min(16, flyElapsed.current * 5.5);
      shipGroup.current.rotation.y += delta * 1.4;
    }
    if (flyElapsed.current >= FLY_SECONDS) {
      flew.current = true;
      store.getState().showToast("Splash landing. Malta National Lake.");
      advanceTo(8);
      store.getState().goToStage("malta", [0, 1.2, 14], 0);
    }
  });

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [];
    if (step === 6) {
      list.push({
        id: "our-car", action: "DRIVE", label: "Get in our car", position: [-4.5, 0, 8],
        radius: INTERACT_RADIUS + 0.8,
        onUse: () => {
          store.getState().showToast("Vroom. Drive to the bad guys' spaceship. There it is.");
          advanceTo(7);
          store.getState().goToStage("spaceship", [0, 1.2, 2], 0);
        },
      });
    }
    if (step === 7 && !flying) {
      list.push({
        id: "spaceship", action: "SNEAK", label: "Sneak on the spaceship", position: [0, 0, -9],
        radius: 5.2,
        onUse: () => {
          store.getState().showToast("We are on. Hold on. Flying to Malta National Lake.");
          setFlying(true);
        },
      });
    }
    return list;
  }, [step, flying]);

  return (
    <>
      <Ground size={[40, 48]} color="#7fae6d" position={[0, 0, -2]} />
      <Block size={[6, 0.07, 44]} color="#5a6b78" position={[-4.5, 0.035, -2]} />
      <Car position={[-4.5, 0, 8]} rotationY={Math.PI} />
      
      {/* Bad guys' spaceship: saucer, dome, legs, ramp, lights */}
      <group ref={shipGroup} position={[0, 0, -14]}>
        <mesh castShadow position={[0, 3.1, 0]}>
          <cylinderGeometry args={[5.6, 3.4, 1.7, 28]} />
          <meshStandardMaterial color="#b9c7d4" roughness={0.35} metalness={0.55} />
        </mesh>
        <mesh castShadow position={[0, 4.35, 0]}>
          <sphereGeometry args={[2.1, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#7fd4e8" roughness={0.2} transparent opacity={0.85} />
        </mesh>
        {Array.from({ length: 10 }, (_, index) => {
          const angle = (index / 10) * Math.PI * 2;
          return (
            <mesh key={index} position={[Math.cos(angle) * 5.15, 2.75, Math.sin(angle) * 5.15]}>
              <sphereGeometry args={[0.3, 10, 8]} />
              <meshStandardMaterial
                color={index % 2 ? "#ffd166" : "#ff8fc7"}
                emissive={index % 2 ? "#d9a441" : "#d65d9e"} emissiveIntensity={0.9}
              />
            </mesh>
          );
        })}
        {([[-3.6, -2.6], [3.6, -2.6], [0, 4.2]] as const).map(([x, z], index) => (
          <mesh key={index} castShadow position={[x, 1.15, z]} rotation={[z > 0 ? 0.35 : -0.2, 0, x > 0 ? 0.3 : -0.3]}>
            <cylinderGeometry args={[0.22, 0.3, 2.5, 10]} />
            <meshStandardMaterial color="#8a9aa6" roughness={0.5} metalness={0.4} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 1.15, 6.4]} rotation={[0.52, 0, 0]}>
          <boxGeometry args={[1.7, 0.18, 5.2]} />
          <meshStandardMaterial color="#8a9aa6" roughness={0.55} metalness={0.35} />
        </mesh>
        <MonsterBuddy position={[-1.4, 4.0, 0]} color="#8e6cc8" />
        <mesh position={[2.8, 2.2, 5.4]} rotation={[1.15, 0, 0]}>
          <coneGeometry args={[1.7, 5.2, 18, 1, true]} />
          <meshBasicMaterial color="#ffd166" transparent opacity={0.28} depthWrite={false} />
        </mesh>
        <MonsterBuddy position={[2.8, 3.4, 3.4]} color="#57b368" />
      </group>
      
      <Trees spots={[[-12, 6], [12, 4], [-13, -8], [13, -10], [10, -20]]} />
      {step === 6 && <Marker position={[-4.5, 0, 8]} color="#57b368" />}
      {step === 7 && !flying && <Marker position={[0, 0, -8]} color="#ffd166" />}
      <BoundaryWalls halfExtent={20} halfExtentZ={24} centerZ={-2} />
      <Interactables items={items} />
    </>
  );
}

/* ---------------- Malta National Lake kayak chase (steps 8-12) ---------------- */

const COUNTRIES: readonly string[] = ["Malta", "Italy", "Greece", "Egypt", "India"];
const GATE_SPOTS: ReadonlyArray<readonly [number, number]> = [
  [0, -14], [-5, -28], [5, -42], [-5, -56], [0, -70],
];
const STEALTH_SPOT: readonly [number, number, number] = [0, 0, -4];
const KEY_SPOT: readonly [number, number, number] = [0, 0, -78];
const MONSTER_RUN_SPEED = 3.1;
const MONSTER_SPRAYED_SPEED = 0.75;
const SPRAY_RANGE_METERS = 23; // generous kid aim assist, wider than monster max lead
const MONSTER_MAX_LEAD_METERS = 17;

function Kayak({ following }: { following: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current || !following) return;
    group.current.position.set(playerPosition.x, -0.18, playerPosition.z);
    group.current.rotation.y = playerFacing.yaw;
  });
  return (
    <group ref={group} position={following ? [0, -0.18, 14] : [2.8, -0.05, 10]} scale={[1, 0.55, 1]}>
      <mesh castShadow position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.38, 1.5, 6, 12]} />
        <meshStandardMaterial color="#e0684a" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.18, 16]} />
        <meshStandardMaterial color="#26313a" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0, 1.45, 0.15]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 1.9, 8]} />
        <meshStandardMaterial color="#8a5a33" roughness={0.8} />
      </mesh>
      {([-1.05, 1.05] as const).map((y) => (
        <mesh key={y} castShadow position={[y * 0.95, 1.45, 0.15]}>
          <boxGeometry args={[0.55, 0.1, 0.3]} />
          <meshStandardMaterial color="#ffd166" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}


function ElephantBoat() {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const yaw = playerFacing.yaw;
    group.current.position.set(
      playerPosition.x + 1.9 * Math.cos(yaw) - 1.6 * Math.sin(yaw),
      -0.12,
      playerPosition.z - 1.9 * Math.sin(yaw) - 1.6 * Math.cos(yaw),
    );
    group.current.rotation.y = yaw;
  });
  return (
    <group ref={group}>
      <mesh castShadow position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.15, 1, 0.42]}>
        <capsuleGeometry args={[0.52, 1.35, 6, 12]} />
        <meshStandardMaterial color="#38618c" roughness={0.6} />
      </mesh>
    </group>
  );
}

export function MaltaStage() {
  const step = useGameStore((state) => state.save.ch4Step);
  useChapter4Objective(step);
  const [gateIndex, setGateIndex] = useState(0);
  const [sprayed, setSprayed] = useState(false);
  const monsterGroup = useRef<THREE.Group>(null);
  const monsterPos = useRef(new THREE.Vector3(0, 0, -16));
  const sprayTarget = useRef(new THREE.Vector3(0, 1, -16));

  useEffect(() => {
    if (step === 10) {
      store.getState().setCounterLabel(`Gates ${gateIndex} of ${COUNTRIES.length}`);
    } else if (step === 11) {
      store.getState().setCounterLabel("Spaceship key");
    }
  }, [step, gateIndex]);

  useFrame((_, delta) => {
    if (step === 9) {
      if (Math.hypot(playerPosition.x - STEALTH_SPOT[0], playerPosition.z - STEALTH_SPOT[2]) < MARKER_REACH_METERS) {
        store.getState().showToast("Spotted! The monsters run around the world. Chase them!");
        advanceTo(10);
      }
    }
    if (step === 10) {
      const gate = GATE_SPOTS[gateIndex];
      if (gate && Math.hypot(playerPosition.x - gate[0], playerPosition.z - gate[1]) < 3.0) {
        const next = gateIndex + 1;
        if (next >= GATE_SPOTS.length) {
          store.getState().showToast("Caught them at the last buoy. The spaceship key fell out.");
          advanceTo(11);
        } else {
          setGateIndex(next);
          store.getState().showToast(`${COUNTRIES[gateIndex]} gate done. Next country: ${COUNTRIES[next]}.`);
        }
      }
      // Monsters run ahead around the world; elephant spray slows them.
      const distance = Math.hypot(
        playerPosition.x - monsterPos.current.x,
        playerPosition.z - monsterPos.current.z,
      );
      const spraying = input.sprayHeld && distance < SPRAY_RANGE_METERS;
      if (spraying !== sprayed) {
        setSprayed(spraying);
        store.getState().setCounterLabel(
          spraying ? "Spray slowed them!" : `Gates ${gateIndex} of ${COUNTRIES.length}`,
        );
      }
      const lead = playerPosition.z - monsterPos.current.z;
      if (monsterPos.current.z > KEY_SPOT[2] + 3 && lead < MONSTER_MAX_LEAD_METERS) {
        monsterPos.current.z -= (spraying ? MONSTER_SPRAYED_SPEED : MONSTER_RUN_SPEED) * delta;
        monsterPos.current.x = Math.sin(monsterPos.current.z / 9) * 3.4;
      }
    }
    if (step >= 11) {
      monsterPos.current.set(-3.4, 0, -76);
    }
    if (monsterGroup.current) monsterGroup.current.position.copy(monsterPos.current);
    sprayTarget.current.copy(monsterPos.current);
  });

  const items = useMemo<Interactable[]>(() => {
    const list: Interactable[] = [];
    if (step === 8) {
      list.push({
        id: "kayak", action: "PADDLE", label: "Get in the kayak, quietly", position: [2.8, 0, 10],
        radius: INTERACT_RADIUS + 0.8,
        onUse: () => {
          store.getState().showToast("Kayak ready. Paddle secretly to the monsters. Shhh.");
          advanceTo(9);
        },
      });
    }
    if (step === 11) {
      list.push({
        id: "spaceship-key", action: "CATCH", label: "Catch the spaceship key", position: KEY_SPOT,
        radius: INTERACT_RADIUS + 1.2,
        onUse: () => {
          store.getState().patchSave({ ch4Step: 12, ch4Done: true });
          store.getState().showToast("Got the spaceship key. Park Clown beaten, together.");
        },
      });
    }
    if (step >= 12) {
      list.push({
        id: "ch4-home", action: "FLY", label: "Fly home", position: KEY_SPOT,
        radius: INTERACT_RADIUS + 1.2,
        onUse: () => store.getState().goToStage("home", [0, 1.2, 6], 0),
      });
    }
    return list;
  }, [step]);

  const gate = GATE_SPOTS[Math.min(gateIndex, GATE_SPOTS.length - 1)];
  return (
    <>
      <Ground size={[44, 112]} color="#3d9bd6" position={[0, -0.25, -34]} />
      <Block size={[44, 0.5, 12]} color="#e8d9ae" position={[0, 0, 14]} />
      <TextLabel position={[0, 4.2, 12]} text="MALTA NATIONAL LAKE" color="#14507a" />
      <Kayak following={step >= 9} />
      {step >= 9 && <ElephantBoat />}
      {/* Buoy gates, country to country around the world */}
      {GATE_SPOTS.map(([x, z], index) => (
        <group key={index} position={[x, 0, z]}>
          {([-2.6, 2.6] as const).map((offset) => (
            <mesh key={offset} castShadow position={[offset, 0.35, 0]}>
              <sphereGeometry args={[0.62, 14, 12]} />
              <meshStandardMaterial
                color={index === gateIndex && step === 10 ? "#ffd166" : "#e0684a"}
                roughness={0.55}
              />
            </mesh>
          ))}
          <mesh position={[0, 1.15, 0]}>
            <torusGeometry args={[2.6, 0.16, 8, 24, Math.PI]} />
            <meshStandardMaterial color={index === gateIndex && step === 10 ? "#ffd166" : "#e0684a"} roughness={0.55} />
          </mesh>
          {index === gateIndex && step === 10 && <TextLabel position={[0, 3.1, 0]} text={COUNTRIES[index] ?? ""} color="#14507a" />}
        </group>
      ))}
      <group ref={monsterGroup} position={[0, 0, -16]} scale={[1.55, 1.55, 1.55]}>
        <MonsterBuddy position={[-1.1, 0, 0]} color="#8e6cc8" />
        <MonsterBuddy position={[1.1, 0, -0.6]} color="#57b368" />
        <Clown position={[0, 0, -2.2]} rotationY={Math.PI} dizzy={step >= 11} />
      </group>
      {step === 10 && <SprayStream target={sprayTarget} targetHeight={1.5} />}
      {/* Spaceship key at the finish */}
      {step >= 11 && (
        <group position={[KEY_SPOT[0], 1.5, KEY_SPOT[2]]}>
          <mesh castShadow rotation={[0, 0.6, 0]}>
            <torusGeometry args={[0.55, 0.16, 10, 22]} />
            <meshStandardMaterial color="#ffd166" emissive="#d9a441" emissiveIntensity={0.7} metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0.75, -0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 1.1, 10]} />
            <meshStandardMaterial color="#ffd166" emissive="#d9a441" emissiveIntensity={0.7} metalness={0.6} roughness={0.3} />
          </mesh>
          <pointLight color="#ffd166" intensity={10} distance={9} />
          <TextLabel position={[0, 1.9, 0]} text="SPACESHIP KEY" color="#7a5410" />
        </group>
      )}
      <Model url={MODEL_PATHS.tree} heightMeters={4.6} position={[-13, 0, 10]} />
      <Model url={MODEL_PATHS.tree} heightMeters={4.2} position={[13, 0, 8]} rotationY={2.1} />
      {step === 8 && <Marker position={[2.8, 0, 10]} color="#57b368" />}
      {step === 9 && <Marker position={STEALTH_SPOT} color="#7fd4e8" />}
      {step === 10 && gate && <Marker position={[gate[0], 0, gate[1]]} />}
      {step >= 11 && <Marker position={KEY_SPOT} color="#57b368" />}
      <BoundaryWalls halfExtent={22} halfExtentZ={56} centerZ={-34} />
      <Interactables items={items} />
    </>
  );
}
