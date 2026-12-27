import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";

// Gummy's house, made realistic at Bujji's word (Dec 27: "Just make
// the house realistic"). Photoscanned CC0 Poly Haven PBR textures
// (see public/assets/MANIFEST.md), pitched snow roof, stone chimney
// with smoke, warm windows, furnished rooms. Gameplay geometry is
// unchanged: same walls, floors, stairs, furniture colliders,
// waypoints and window escape as the dollhouse version. Detail
// pieces carry no colliders, so nothing new can trap the player.

const TEXTURE_BASE = "./assets/textures/house";
type TextureName = "siding" | "stone" | "roof" | "snow" | "floor";
const TEXTURE_FILES: Record<TextureName, string> = {
  siding: "weathered_plank_siding",
  stone: "rustic_stone_wall",
  roof: "red_slate_roof_tiles_01",
  snow: "snow_02",
  floor: "wood_floor",
};

interface PbrMaps {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

function usePbr(name: TextureName, repeat: readonly [number, number]): PbrMaps {
  const file = TEXTURE_FILES[name];
  const loaded = useTexture([
    `${TEXTURE_BASE}/${file}_diff.webp`,
    `${TEXTURE_BASE}/${file}_nor_gl.webp`,
    `${TEXTURE_BASE}/${file}_rough.webp`,
  ]);
  return useMemo(() => {
    const [diffuse, normal, rough] = loaded as THREE.Texture[];
    const prepare = (texture: THREE.Texture, srgb: boolean): THREE.Texture => {
      const copy = texture.clone();
      copy.wrapS = THREE.RepeatWrapping;
      copy.wrapT = THREE.RepeatWrapping;
      copy.repeat.set(repeat[0], repeat[1]);
      copy.anisotropy = 4;
      if (srgb) copy.colorSpace = THREE.SRGBColorSpace;
      copy.needsUpdate = true;
      return copy;
    };
    return {
      map: prepare(diffuse as THREE.Texture, true),
      normalMap: prepare(normal as THREE.Texture, false),
      roughnessMap: prepare(rough as THREE.Texture, false),
    };
  }, [loaded, repeat]);
}

type Vec3 = readonly [number, number, number];

interface TexBoxProps {
  texture: TextureName;
  repeat?: readonly [number, number];
  size: Vec3;
  position: Vec3;
  rotation?: Vec3;
  tint?: string;
  solid?: boolean;
}

function TexBox({ texture, repeat = [2, 2], size, position, rotation = [0, 0, 0], tint = "#ffffff", solid = false }: TexBoxProps) {
  const maps = usePbr(texture, repeat);
  const mesh = (
    <mesh castShadow={solid} receiveShadow position={solid ? [0, 0, 0] : [position[0], position[1], position[2]]} rotation={[rotation[0], rotation[1], rotation[2]]}>
      <boxGeometry args={[size[0], size[1], size[2]]} />
      <meshStandardMaterial {...maps} color={tint} roughness={1} />
    </mesh>
  );
  if (!solid) return mesh;
  return (
    <RigidBody type="fixed" colliders={false} position={[position[0], position[1], position[2]]} rotation={[rotation[0], rotation[1], rotation[2]]}>
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} friction={0} />
      {mesh}
    </RigidBody>
  );
}

interface PlainBoxProps {
  size: Vec3;
  position: Vec3;
  color: string;
  rotation?: Vec3;
  roughness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  solid?: boolean;
  ghost?: boolean;
}

function PlainBox({ size, position, color, rotation = [0, 0, 0], roughness = 0.85, emissive, emissiveIntensity = 0, solid = false, ghost = false }: PlainBoxProps) {
  const mesh = (
    <mesh castShadow={solid} receiveShadow position={solid ? [0, 0, 0] : [position[0], position[1], position[2]]} rotation={[rotation[0], rotation[1], rotation[2]]}>
      <boxGeometry args={[size[0], size[1], size[2]]} />
      <meshStandardMaterial color={color} roughness={roughness} emissive={emissive ?? "#000000"} emissiveIntensity={emissiveIntensity} transparent={ghost} opacity={ghost ? 0 : 1} depthWrite={!ghost} />
    </mesh>
  );
  if (!solid) return mesh;
  return (
    <RigidBody type="fixed" colliders={false} position={[position[0], position[1], position[2]]} rotation={[rotation[0], rotation[1], rotation[2]]}>
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} friction={0} />
      {mesh}
    </RigidBody>
  );
}

const BEAM = "#5d4028";
const TRIM = "#f7f3ea";
const WARM_GLASS = "#ffca7a";

/** Window with white frame, cross mullions and warm glowing glass. */
function WarmWindow({ position, rotationY = 0, width = 1.7, height = 1.6 }: {
  position: Vec3; rotationY?: number; width?: number; height?: number;
}) {
  return (
    <group position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      <PlainBox size={[width + 0.24, height + 0.24, 0.14]} position={[0, 0, 0]} color={TRIM} />
      <PlainBox size={[width, height, 0.18]} position={[0, 0, 0]} color={WARM_GLASS} emissive="#ff9d3c" emissiveIntensity={1.15} roughness={0.25} />
      <PlainBox size={[0.09, height, 0.22]} position={[0, 0, 0]} color={TRIM} />
      <PlainBox size={[width, 0.09, 0.22]} position={[0, 0, 0]} color={TRIM} />
      {/* Snowy sill */}
      <PlainBox size={[width + 0.4, 0.16, 0.34]} position={[0, -height / 2 - 0.16, 0.06]} color="#ffffff" roughness={1} />
    </group>
  );
}

function Gable({ x }: { x: number }) {
  const maps = usePbr("siding", [3, 1]);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-6, 0);
    shape.lineTo(6, 0);
    shape.lineTo(0, 2.25);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);
  return (
    <mesh geometry={geometry} position={[x, 6.8, -18]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
      <meshStandardMaterial {...maps} side={THREE.DoubleSide} roughness={1} />
    </mesh>
  );
}

const SMOKE_COUNT = 9;

function ChimneySmoke() {
  const puffs = useRef<Array<THREE.Mesh | null>>([]);
  useFrame(() => {
    const now = performance.now() / 1000;
    puffs.current.forEach((puff, index) => {
      if (!puff) return;
      const cycle = ((now * 0.14 + index / SMOKE_COUNT) % 1 + 1) % 1;
      puff.position.set(5.8 + cycle * 1.5, 9.9 + cycle * 3.4, -20.5 + cycle * 0.5);
      const scale = 0.35 + cycle * 1.15;
      puff.scale.set(scale, scale * 0.8, scale);
      const material = puff.material as THREE.MeshStandardMaterial;
      material.opacity = 0.5 * (1 - cycle);
    });
  });
  return (
    <>
      {Array.from({ length: SMOKE_COUNT }, (_, index) => (
        <mesh key={index} ref={(mesh) => { puffs.current[index] = mesh; }}>
          <sphereGeometry args={[0.55, 12, 10]} />
          <meshStandardMaterial color="#f4f7fa" transparent opacity={0.4} roughness={1} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

function Fireplace() {
  const flames = useRef<Array<THREE.Mesh | null>>([]);
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const now = performance.now() / 1000;
    flames.current.forEach((flame, index) => {
      if (!flame) return;
      const flicker = 1 + Math.sin(now * 9 + index * 2.1) * 0.22;
      flame.scale.set(1, flicker, 1);
    });
    if (light.current) light.current.intensity = 14 + Math.sin(now * 7.3) * 3;
  });
  return (
    <group>
      <TexBox texture="stone" repeat={[1.4, 2.2]} size={[2.3, 3.2, 0.7]} position={[5.8, 1.6, -23.55]} solid />
      <PlainBox size={[1.15, 1.05, 0.3]} position={[5.8, 0.62, -23.15]} color="#241a12" roughness={1} />
      <PlainBox size={[2.6, 0.18, 0.95]} position={[5.8, 1.72, -23.45]} color={BEAM} />
      {[-0.28, 0, 0.28].map((offset, index) => (
        <mesh key={offset} ref={(mesh) => { flames.current[index] = mesh; }} position={[5.8 + offset, 0.55, -23.05]}>
          <coneGeometry args={[0.27, 1.1, 10]} />
          <meshStandardMaterial color={index === 1 ? "#ffd166" : "#ff8c42"} emissive="#ff7b24" emissiveIntensity={2.2} roughness={0.4} />
        </mesh>
      ))}
      {[-0.3, 0.25].map((offset) => (
        <mesh key={offset} castShadow position={[5.8 + offset, 0.2, -23.02]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.85, 9]} />
          <meshStandardMaterial color="#4c3220" roughness={1} />
        </mesh>
      ))}
      <pointLight ref={light} position={[5.8, 1.1, -22.4]} color="#ff9d4d" intensity={14} distance={9} />
    </group>
  );
}

function Sofa() {
  const fabric = "#5b7a99";
  return (
    <group>
      <PlainBox size={[3.4, 0.9, 1.2]} position={[4.5, 0.45, -16]} color={fabric} solid />
      <PlainBox size={[3.4, 1.0, 0.32]} position={[4.5, 1.15, -15.55]} color={fabric} />
      {[-1.45, 1.45].map((offset) => (
        <PlainBox key={offset} size={[0.42, 0.65, 1.2]} position={[4.5 + offset, 1.0, -16]} color="#2f5478" />
      ))}
      {[-0.82, 0.82].map((offset) => (
        <PlainBox key={offset} size={[1.45, 0.22, 1.0]} position={[4.5 + offset, 0.98, -16.05]} color="#4a7bab" roughness={0.95} />
      ))}
      <PlainBox size={[0.62, 0.62, 0.18]} position={[3.5, 1.25, -15.85]} color="#e8b64c" rotation={[0, 0, 0.35]} />
    </group>
  );
}

function KitchenAndTable() {
  return (
    <group>
      {/* Dining table with legs and chairs (table collider as before) */}
      <TexBox texture="floor" repeat={[1.2, 0.8]} size={[2.4, 0.16, 1.4]} position={[-4.5, 0.82, -16]} />
      <PlainBox size={[2.4, 0.8, 1.4]} position={[-4.5, 0.4, -16]} color="#000000" solid ghost />
      {([[-5.45, -16.55], [-3.55, -16.55], [-5.45, -15.45], [-3.55, -15.45]] as const).map(([x, z], index) => (
        <PlainBox key={index} size={[0.14, 0.8, 0.14]} position={[x, 0.4, z]} color={BEAM} />
      ))}
      {([-5.2, -3.8] as const).map((x) => (
        <group key={x}>
          <PlainBox size={[0.62, 0.1, 0.62]} position={[x, 0.5, -14.9]} color="#8a5a33" />
          <PlainBox size={[0.62, 0.85, 0.1]} position={[x, 0.95, -14.62]} color="#8a5a33" />
        </group>
      ))}
      {/* Bowl of fish on the table: Gummy's dinner */}
      <mesh castShadow position={[-4.5, 0.98, -16]}>
        <cylinderGeometry args={[0.34, 0.22, 0.18, 14]} />
        <meshStandardMaterial color="#d9534f" roughness={0.5} />
      </mesh>
      {/* Kitchen counter along the back-left wall */}
      <PlainBox size={[3.6, 0.95, 0.85]} position={[-5.6, 0.48, -23.45]} color="#7d9b76" solid />
      <PlainBox size={[3.7, 0.1, 0.95]} position={[-5.6, 1.0, -23.45]} color="#e8e2d4" />
      {[-6.9, -5.9, -4.9].map((x) => (
        <PlainBox key={x} size={[0.82, 0.72, 0.06]} position={[x, 0.5, -23.0]} color="#6d8a66" />
      ))}
      <PlainBox size={[0.95, 1.9, 0.85]} position={[-2.9, 0.95, -23.45]} color="#cfd8dc" roughness={0.35} solid />
      <PlainBox size={[0.9, 0.08, 0.7]} position={[-6.6, 1.08, -23.45]} color="#37474f" />
      <mesh castShadow position={[-4.7, 1.22, -23.45]}>
        <cylinderGeometry args={[0.2, 0.24, 0.34, 12]} />
        <meshStandardMaterial color="#b0bec5" roughness={0.3} metalness={0.6} />
      </mesh>
    </group>
  );
}

function Bed({ x, blanket }: { x: number; blanket: string }) {
  return (
    <group>
      <PlainBox size={[2.6, 0.7, 1.6]} position={[x, 3.6, -21]} color={blanket} solid />
      <PlainBox size={[2.6, 1.25, 0.18]} position={[x, 3.85, -21.85]} color={BEAM} />
      <PlainBox size={[2.45, 0.22, 1.45]} position={[x, 4.02, -21]} color="#f5efe2" />
      <PlainBox size={[2.45, 0.18, 1.05]} position={[x, 4.08, -20.75]} color={blanket} roughness={0.95} />
      <PlainBox size={[1.15, 0.22, 0.55]} position={[x, 4.12, -21.5]} color="#ffffff" roughness={0.95} />
    </group>
  );
}

function Rug({ position, size, color }: { position: Vec3; size: readonly [number, number]; color: string }) {
  return (
    <group>
      <PlainBox size={[size[0], 0.05, size[1]]} position={position} color={color} roughness={1} />
      <PlainBox size={[size[0] - 0.55, 0.06, size[1] - 0.55]} position={[position[0], position[1] + 0.005, position[2]]} color="#f0e3c8" roughness={1} />
      <PlainBox size={[size[0] - 1.1, 0.07, size[1] - 1.1]} position={[position[0], position[1] + 0.01, position[2]]} color={color} roughness={1} />
    </group>
  );
}

function FloorOverlay({ size, position }: { size: readonly [number, number]; position: Vec3 }) {
  const maps = usePbr("floor", [size[0] / 1.4, size[1] / 1.4]);
  return (
    <mesh receiveShadow position={[position[0], position[1], position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[size[0], size[1]]} />
      <meshStandardMaterial {...maps} roughness={0.9} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}

export function SnowyGround() {
  const maps = usePbr("snow", [16, 20]);
  return (
    <mesh receiveShadow position={[0, 0.02, -6]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[44, 56]} />
      <meshStandardMaterial {...maps} color="#f4f9ff" roughness={1} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}

const ROOF_ANGLE = Math.atan2(2.2, 7);
const STAIR_COUNT = 6;

export function GummyHouse() {
  return (
    <group>
      {/* Stone foundation + plank walls (same footprint/colliders) */}
      <TexBox texture="stone" repeat={[7, 0.5]} size={[16.5, 0.75, 12.5]} position={[0, 0.18, -18]} />
      <TexBox texture="siding" repeat={[7, 3]} size={[16.35, 6.8, 0.35]} position={[0, 3.4, -24]} solid />
      <TexBox texture="siding" repeat={[5, 3]} size={[0.35, 6.8, 12.35]} position={[-8, 3.4, -18]} solid />
      <TexBox texture="siding" repeat={[5, 3]} size={[0.35, 6.8, 12.35]} position={[8, 3.4, -18]} solid />
      <TexBox texture="siding" repeat={[3, 1.5]} size={[6.4, 3.2, 0.35]} position={[-4.8, 1.6, -12]} solid />
      <TexBox texture="siding" repeat={[3, 1.5]} size={[6.4, 3.2, 0.35]} position={[4.8, 1.6, -12]} solid />
      {/* Upper front wall with three window openings */}
      <TexBox texture="siding" repeat={[7, 0.7]} size={[16.35, 1.0, 0.35]} position={[0, 3.7, -12]} solid />
      <TexBox texture="siding" repeat={[7, 0.6]} size={[16.35, 1.0, 0.35]} position={[0, 6.3, -12]} solid />
      {([[-6.95, 2.1], [-2.43, 2.75], [2.43, 2.75], [6.95, 2.1]] as const).map(([x, width]) => (
        <TexBox key={x} texture="siding" repeat={[0.8, 0.8]} size={[width, 1.7, 0.35]} position={[x, 5.0, -12]} solid />
      ))}
      {/* Thick invisible wall cores: no tunnelling at low frame rates */}
      <PlainBox size={[16.5, 6.8, 0.9]} position={[0, 3.4, -24.45]} color="#000000" solid ghost />
      <PlainBox size={[0.9, 6.8, 12.5]} position={[-8.45, 3.4, -18]} color="#000000" solid ghost />
      <PlainBox size={[0.9, 6.8, 12.5]} position={[8.45, 3.4, -18]} color="#000000" solid ghost />
      {/* Corner posts and beams */}
      {([[-8, -12], [8, -12], [-8, -24], [8, -24]] as const).map(([x, z], index) => (
        <PlainBox key={index} size={[0.42, 6.9, 0.42]} position={[x, 3.45, z]} color={BEAM} />
      ))}
      <PlainBox size={[16.5, 0.34, 0.44]} position={[0, 3.25, -12]} color={BEAM} />
      <PlainBox size={[16.5, 0.34, 0.44]} position={[0, 6.85, -12]} color={BEAM} />
      {/* Front door, open, with porch, steps and lanterns */}
      <PlainBox size={[0.28, 3.3, 0.24]} position={[-1.62, 1.65, -11.95]} color={TRIM} />
      <PlainBox size={[0.28, 3.3, 0.24]} position={[1.62, 1.65, -11.95]} color={TRIM} />
      <PlainBox size={[3.5, 0.28, 0.24]} position={[0, 3.28, -11.95]} color={TRIM} />
      <group position={[-1.45, 0, -12]} rotation={[0, -0.85, 0]}>
        <TexBox texture="siding" repeat={[0.8, 1.6]} size={[1.45, 3.0, 0.12]} position={[0.72, 1.5, 0]} tint="#b5533c" />
        <mesh castShadow position={[1.25, 1.5, 0.14]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#e8b64c" roughness={0.3} metalness={0.7} />
        </mesh>
      </group>
      <TexBox texture="floor" repeat={[2.4, 1.2]} size={[5.6, 0.22, 2.6]} position={[0, 0.11, -10.6]} solid />
      <PlainBox size={[3.2, 0.18, 0.8]} position={[0, 0.12, -9.0]} color="#ffffff" roughness={1} />
      {[-2.3, 2.3].map((x) => (
        <group key={x}>
          <PlainBox size={[0.3, 0.44, 0.3]} position={[x, 2.45, -11.7]} color="#37474f" />
          <PlainBox size={[0.2, 0.3, 0.2]} position={[x, 2.45, -11.68]} color={WARM_GLASS} emissive="#ff9d3c" emissiveIntensity={1.6} />
        </group>
      ))}
      {/* Warm windows: front both floors, sides */}
      <WarmWindow position={[-4.8, 1.95, -11.82]} />
      <WarmWindow position={[4.8, 1.95, -11.82]} />
      {[-4.85, 0, 4.85].map((x) => (
        <WarmWindow key={x} position={[x, 5.0, -11.82]} width={1.9} height={1.55} />
      ))}
      <WarmWindow position={[-8.18, 2.0, -18]} rotationY={-Math.PI / 2} />
      <WarmWindow position={[8.18, 2.0, -17]} rotationY={Math.PI / 2} />
      {/* Pitched slate roof, snow blanket, icicles, gables, chimney */}
      <Gable x={-8} />
      <Gable x={8} />
      <TexBox texture="roof" repeat={[7, 3]} size={[17.6, 0.3, 7.9]} position={[0, 7.92, -14.45]} rotation={[ROOF_ANGLE, 0, 0]} />
      <TexBox texture="roof" repeat={[7, 3]} size={[17.6, 0.3, 7.9]} position={[0, 7.92, -21.55]} rotation={[-ROOF_ANGLE, 0, 0]} />
      <TexBox texture="snow" repeat={[8, 3.4]} size={[17.7, 0.22, 7.7]} position={[0, 8.14, -14.38]} rotation={[ROOF_ANGLE, 0, 0]} tint="#f7fbff" />
      <TexBox texture="snow" repeat={[8, 3.4]} size={[17.7, 0.22, 7.7]} position={[0, 8.14, -21.62]} rotation={[-ROOF_ANGLE, 0, 0]} tint="#f7fbff" />
      <PlainBox size={[17.7, 0.34, 0.6]} position={[0, 9.12, -18]} color="#ffffff" roughness={1} />
      {Array.from({ length: 15 }, (_, index) => -7.7 + index * 1.1).map((x) => (
        <mesh key={x} position={[x, 6.55, -10.85]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.09, 0.55 + (Math.abs(x * 7) % 0.35), 7]} />
          <meshStandardMaterial color="#dff2ff" roughness={0.25} transparent opacity={0.9} />
        </mesh>
      ))}
      <TexBox texture="stone" repeat={[0.8, 1.6]} size={[1.15, 3.8, 1.15]} position={[5.8, 7.9, -20.5]} />
      <PlainBox size={[1.45, 0.24, 1.45]} position={[5.8, 9.85, -20.5]} color="#ffffff" roughness={1} />
      <ChimneySmoke />
      {/* Floors: wood overlay ground + upper (colliders as before) */}
      <FloorOverlay size={[15.8, 11.8]} position={[0, 0.045, -18]} />
      <TexBox texture="floor" repeat={[5, 5]} size={[11.5, 0.35, 12]} position={[2.2, 3.05, -18]} solid />
      <TexBox texture="floor" repeat={[2, 1.6]} size={[4.4, 0.35, 3.5]} position={[-5.8, 3.05, -22.25]} solid />
      {/* Ceiling beams */}
      {[-22.5, -20, -17.5, -15, -12.8].map((z) => (
        <PlainBox key={z} size={[15.8, 0.18, 0.24]} position={[0, 2.94, z]} color={BEAM} />
      ))}
      <TexBox texture="floor" repeat={[6, 4]} size={[16, 0.15, 12]} position={[0, 6.82, -18]} tint="#e8dcc8" />
      {[-22, -18, -14].map((z) => (
        <PlainBox key={z} size={[15.8, 0.26, 0.3]} position={[0, 6.62, z]} color={BEAM} />
      ))}
      {/* Stairs with railing (same steps/colliders) */}
      {Array.from({ length: STAIR_COUNT }, (_, index) => (
        <TexBox
          key={index}
          texture="floor"
          repeat={[1.2, 0.7]}
          size={[2.6, 0.55 + index * 0.53, 1.5]}
          position={[-6.2, (0.55 + index * 0.53) / 2, -13.6 - index * 1.15]}
        />
      ))}
      {/* Invisible ramp over the steps: a kid walks up, no jumping
          or snagging on step edges (capsule vs 0.53 m rises). */}
      <PlainBox size={[2.6, 0.2, 8.6]} position={[-6.2, 1.53, -16.65]} color="#000000" rotation={[0.39, 0, 0]} solid ghost />
      <PlainBox size={[0.12, 0.12, 7.4]} position={[-4.85, 2.35, -16.6]} color={BEAM} rotation={[0.42, 0, 0]} />
      {Array.from({ length: 6 }, (_, index) => (
        <PlainBox key={index} size={[0.09, 1.0, 0.09]} position={[-4.85, 0.9 + index * 0.5, -13.8 - index * 1.12]} color={BEAM} />
      ))}
      {/* Downstairs rooms */}
      <Rug position={[3.4, 0.09, -18.6]} size={[5.6, 4.2]} color="#a63d40" />
      <Sofa />
      <KitchenAndTable />
      <Fireplace />
      <PlainBox size={[0.5, 2.5, 2.6]} position={[-7.6, 1.25, -15]} color={BEAM} solid />
      {[-15.8, -15, -14.2].map((z, index) => (
        <PlainBox key={z} size={[0.56, 0.5, 0.62]} position={[-7.55, 0.75 + index * 0.62, z]} color={["#b03a3a", "#38618c", "#3f9e8c"][index] as string} />
      ))}
      <PlainBox size={[1.7, 1.15, 0.1]} position={[-1.5, 2.0, -23.78]} color={BEAM} />
      <PlainBox size={[1.45, 0.9, 0.12]} position={[-1.5, 2.0, -23.76]} color="#a8d8ea" emissive="#5d8aa8" emissiveIntensity={0.25} />
      <PlainBox size={[0.72, 0.3, 0.06]} position={[-1.55, 2.0, -23.68]} color="#f2994a" roughness={0.7} />
      <mesh position={[-1.05, 2.0, -23.68]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.2, 0.34, 8]} />
        <meshStandardMaterial color="#e07b39" roughness={0.7} />
      </mesh>
      {/* Upstairs rooms: beds, desk, wardrobe, rug, lamp */}
      <Rug position={[0, 3.32, -19.6]} size={[4.2, 2.6]} color="#8a4a52" />
      <Bed x={-4.4} blanket="#8a7aa8" />
      <Bed x={4.4} blanket="#6a9a8c" />
      <PlainBox size={[1.9, 0.14, 0.95]} position={[0, 3.95, -23.3]} color="#8a5a33" />
      <PlainBox size={[1.9, 0.72, 0.95]} position={[0, 3.58, -23.3]} color="#000000" solid ghost />
      <PlainBox size={[0.75, 0.5, 0.06]} position={[0, 4.32, -23.55]} color="#26313a" emissive="#7fd4e8" emissiveIntensity={0.7} />
      <PlainBox size={[1.7, 2.5, 0.75]} position={[7.15, 4.48, -15.2]} color="#7a5230" solid />
      <PlainBox size={[0.08, 2.2, 0.06]} position={[7.15, 4.48, -14.8]} color={BEAM} />
      <PlainBox size={[1.5, 0.75, 0.85]} position={[-6.9, 3.6, -14.2]} color="#b5533c" solid />
      <group position={[2.6, 3.23, -22.9]}>
        <mesh castShadow position={[0, 0.75, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.5, 8]} />
          <meshStandardMaterial color="#37474f" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.62, 0]}>
          <coneGeometry args={[0.42, 0.55, 14]} />
          <meshStandardMaterial color="#ffd9a0" emissive="#ff9d3c" emissiveIntensity={1.3} roughness={0.8} />
        </mesh>
      </group>
      {/* Escape window, east wall upstairs: open, curtains, snowy sill.
          Interactable position/radius unchanged in chapter3.tsx. */}
      <group position={[7.8, 4.6, -22]} rotation={[0, -Math.PI / 2, 0]}>
        <PlainBox size={[2.45, 2.25, 0.16]} position={[0, 0, 0]} color={TRIM} />
        <PlainBox size={[2.1, 1.9, 0.2]} position={[0, 0, 0]} color="#bfe6f7" emissive="#8fcbe8" emissiveIntensity={0.85} roughness={0.2} />
        <PlainBox size={[0.09, 1.9, 0.24]} position={[0, 0, 0]} color={TRIM} />
        <PlainBox size={[2.1, 0.09, 0.24]} position={[0, 0, 0]} color={TRIM} />
        <PlainBox size={[0.5, 2.05, 0.1]} position={[-1.05, 0, 0.18]} color="#a63d40" roughness={1} />
        <PlainBox size={[0.5, 2.05, 0.1]} position={[1.05, 0, 0.18]} color="#a63d40" roughness={1} />
        <PlainBox size={[2.7, 0.18, 0.42]} position={[0, -1.2, 0.08]} color="#ffffff" roughness={1} />
      </group>
    </group>
  );
}
