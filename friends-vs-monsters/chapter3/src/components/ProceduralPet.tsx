import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

// Coati and dragon have no realistic CC0/CC-BY model in the approved
// sources (Poly Haven, ambientCG, Objaverse, Smithsonian, ToxSam) as of
// Dec 26, 2026. These shaped procedural models carry over the v10 look
// until a licensed model exists. See public/assets/MANIFEST.md.
export function ProceduralPet({ pet, walking }: { pet: "coati" | "dragon"; walking: boolean }) {
  const group = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const wings = useRef<Array<THREE.Mesh | null>>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (group.current) {
      group.current.position.y = walking ? Math.abs(Math.sin(t * 8)) * 0.06 : Math.sin(t * 2.1) * 0.015;
      group.current.rotation.z = Math.sin(t * 1.4) * 0.02;
    }
    if (tail.current) tail.current.rotation.x = Math.sin(t * (walking ? 6 : 2)) * 0.14;
    wings.current.forEach((wing, index) => {
      if (wing) wing.rotation.z = (index === 0 ? 1 : -1) * (0.35 + Math.sin(t * 9) * 0.45);
    });
  });

  if (pet === "coati") {
    return (
      <group ref={group}>
        <mesh castShadow position={[0, 0.34, 0]} scale={[0.62, 0.55, 1.05]}>
          <sphereGeometry args={[0.42, 20, 16]} />
          <meshStandardMaterial color="#8a5a33" roughness={0.9} />
        </mesh>
        <mesh castShadow position={[0, 0.52, 0.52]} scale={[0.7, 0.65, 0.8]}>
          <sphereGeometry args={[0.3, 18, 14]} />
          <meshStandardMaterial color="#9c6a3d" roughness={0.9} />
        </mesh>
        {/* long snout */}
        <mesh castShadow position={[0, 0.46, 0.88]} rotation={[Math.PI / 2.25, 0, 0]}>
          <coneGeometry args={[0.13, 0.52, 14]} />
          <meshStandardMaterial color="#6b4423" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.4, 1.12]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <meshStandardMaterial color="#2b1c10" roughness={0.6} />
        </mesh>
        {[-0.16, 0.16].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.6, 0.72]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#1c120a" />
            </mesh>
            <mesh castShadow position={[x * 1.25, 0.78, 0.42]}>
              <sphereGeometry args={[0.1, 12, 10]} />
              <meshStandardMaterial color="#7a4a28" roughness={0.9} />
            </mesh>
          </group>
        ))}
        {/* ringed tail straight up, like the resort coati */}
        <group ref={tail} position={[0, 0.42, -0.48]}>
          {[0, 1, 2, 3, 4, 5].map((segment) => (
            <mesh key={segment} castShadow position={[0, 0.16 + segment * 0.17, -segment * 0.035]}>
              <cylinderGeometry args={[0.075 - segment * 0.007, 0.082 - segment * 0.007, 0.18, 10]} />
              <meshStandardMaterial color={segment % 2 ? "#e8dcc8" : "#5a3a20"} roughness={0.9} />
            </mesh>
          ))}
        </group>
        {([[-0.2, 0.34], [0.2, 0.34], [-0.2, -0.34], [0.2, -0.34]] as const).map(([x, z], index) => (
          <mesh key={index} castShadow position={[x, 0.14, z]}>
            <cylinderGeometry args={[0.07, 0.08, 0.3, 10]} />
            <meshStandardMaterial color="#6b4423" roughness={0.9} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group ref={group}>
      <mesh castShadow position={[0, 0.42, 0]} scale={[0.66, 0.6, 1.05]}>
        <sphereGeometry args={[0.46, 20, 16]} />
        <meshStandardMaterial color="#57b368" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.38, 0.18]} scale={[0.5, 0.48, 0.85]}>
        <sphereGeometry args={[0.42, 18, 14]} />
        <meshStandardMaterial color="#f2e3b8" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 0.78, 0.5]} scale={[0.78, 0.72, 0.85]}>
        <sphereGeometry args={[0.34, 18, 14]} />
        <meshStandardMaterial color="#57b368" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0, 0.68, 0.82]} scale={[0.62, 0.45, 0.7]}>
        <sphereGeometry args={[0.26, 16, 12]} />
        <meshStandardMaterial color="#7cc46a" roughness={0.6} />
      </mesh>
      {[-0.15, 0.15].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.88, 0.74]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color="#173042" />
          </mesh>
          <mesh castShadow position={[x * 1.3, 1.08, 0.38]} rotation={[-0.35, 0, x > 0 ? -0.3 : 0.3]}>
            <coneGeometry args={[0.07, 0.3, 10]} />
            <meshStandardMaterial color="#f2e3b8" roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* friendly wings, gold sparkle puffs, no fire */}
      {[-1, 1].map((side, index) => (
        <mesh
          key={side}
          ref={(mesh) => { wings.current[index] = mesh; }}
          castShadow
          position={[side * 0.52, 0.72, -0.12]}
          rotation={[0, side * 0.5, side * 0.35]}
        >
          <coneGeometry args={[0.34, 0.95, 4]} />
          <meshStandardMaterial color="#8e6cc8" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <group ref={tail} position={[0, 0.4, -0.5]}>
        {[0, 1, 2].map((segment) => (
          <mesh key={segment} castShadow position={[0, -segment * 0.05, -0.2 - segment * 0.24]} rotation={[Math.PI / 2.3, 0, 0]}>
            <coneGeometry args={[0.14 - segment * 0.035, 0.42, 10]} />
            <meshStandardMaterial color="#57b368" roughness={0.55} />
          </mesh>
        ))}
      </group>
      {([[-0.22, 0.3], [0.22, 0.3], [-0.22, -0.32], [0.22, -0.32]] as const).map(([x, z], index) => (
        <mesh key={index} castShadow position={[x, 0.13, z]}>
          <cylinderGeometry args={[0.08, 0.09, 0.28, 10]} />
          <meshStandardMaterial color="#4d9e5a" roughness={0.6} />
        </mesh>
      ))}
      <pointLight color="#ffd166" intensity={1.6} distance={2.6} position={[0, 0.8, 0.9]} />
    </group>
  );
}
