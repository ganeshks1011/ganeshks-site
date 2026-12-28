import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, Group, MeshStandardMaterial } from "three";

// Shaped, friendly scenery. No movie/airline assets or logos: generic
// green plane, generic friendly dinosaurs, original island and houses.

export function Sign({ text, position, width = 6, color = "#14532d", bg = "#fef9c3" }:
  { text: string; position: [number, number, number]; width?: number; color?: string; bg?: string }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024; canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 1024, 256);
      ctx.strokeStyle = color; ctx.lineWidth = 18; ctx.strokeRect(9, 9, 1006, 238);
      ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `bold ${text.length > 14 ? 92 : 128}px system-ui, sans-serif`;
      ctx.fillText(text, 512, 134);
    }
    return new CanvasTexture(canvas);
  }, [text, color, bg]);
  return (
    <group position={position}>
      <mesh position={[0, 0, 0]}><planeGeometry args={[width, width / 4]} />
        <meshStandardMaterial map={texture} /></mesh>
      <mesh position={[-width / 3, -width / 4, -0.05]}><cylinderGeometry args={[0.07, 0.07, width / 2]} />
        <meshStandardMaterial color="#78716c" /></mesh>
      <mesh position={[width / 3, -width / 4, -0.05]}><cylinderGeometry args={[0.07, 0.07, width / 2]} />
        <meshStandardMaterial color="#78716c" /></mesh>
    </group>
  );
}

export function PalmTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const fronds = [0, 1, 2, 3, 4, 5];
  return (
    <group position={position} scale={scale}>
      <mesh position={[0.25, 1.9, 0]} rotation={[0, 0, -0.14]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 3.9, 8]} /><meshStandardMaterial color="#92600f" roughness={0.95} /></mesh>
      {fronds.map((i) => (
        <mesh key={i} position={[0.55 + Math.cos(i * 1.05) * 1.15, 4.05, Math.sin(i * 1.05) * 1.15]}
          rotation={[Math.sin(i * 1.05) * 0.55, -i * 1.05, -Math.cos(i * 1.05) * 0.55]} castShadow>
          <boxGeometry args={[2.5, 0.07, 0.55]} /><meshStandardMaterial color="#16a34a" roughness={0.9} /></mesh>
      ))}
      {([[-0.25, 0], [0.3, 0.25], [0.05, -0.3]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[0.55 + x, 3.65, z]} castShadow>
          <sphereGeometry args={[0.24, 12, 10]} /><meshStandardMaterial color="#65a30d" roughness={0.8} /></mesh>
      ))}
    </group>
  );
}

export function Person({ position, shirt, skin = "#f2c79b", hair = "#292524", scale = 1, dress = false }:
  { position: [number, number, number]; shirt: string; skin?: string; hair?: string; scale?: number; dress?: boolean }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (group.current) group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2.2) * 0.03;
  });
  return (
    <group ref={group} position={position} scale={scale}>
      {dress ? (
        <mesh position={[0, 0.62, 0]} castShadow><coneGeometry args={[0.42, 1.05, 14]} />
          <meshStandardMaterial color={shirt} roughness={0.85} /></mesh>
      ) : (<>
        <mesh position={[-0.15, 0.32, 0]} castShadow><capsuleGeometry args={[0.12, 0.42, 4, 8]} />
          <meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[0.15, 0.32, 0]} castShadow><capsuleGeometry args={[0.12, 0.42, 4, 8]} />
          <meshStandardMaterial color="#334155" /></mesh>
        <mesh position={[0, 0.95, 0]} castShadow><capsuleGeometry args={[0.3, 0.5, 6, 12]} />
          <meshStandardMaterial color={shirt} roughness={0.85} /></mesh>
      </>)}
      <mesh position={[-0.42, 0.95, 0]} rotation={[0, 0, 0.35]} castShadow>
        <capsuleGeometry args={[0.1, 0.42, 4, 8]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[0.42, 0.95, 0]} rotation={[0, 0, -0.35]} castShadow>
        <capsuleGeometry args={[0.1, 0.42, 4, 8]} /><meshStandardMaterial color={skin} /></mesh>
      <mesh position={[0, 1.58, 0]} castShadow><sphereGeometry args={[0.3, 18, 14]} />
        <meshStandardMaterial color={skin} roughness={0.7} /></mesh>
      <mesh position={[0, 1.74, -0.03]}><sphereGeometry args={[0.31, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={hair} roughness={0.95} /></mesh>
      <mesh position={[-0.11, 1.6, 0.27]}><sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#1c1917" /></mesh>
      <mesh position={[0.11, 1.6, 0.27]}><sphereGeometry args={[0.035, 8, 8]} />
        <meshStandardMaterial color="#1c1917" /></mesh>
    </group>
  );
}

export function AnnaMonster({ position }: { position: [number, number, number] }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.position.y = position[1] + Math.abs(Math.sin(clock.elapsedTime * 3)) * 0.12;
      group.current.rotation.y = Math.sin(clock.elapsedTime * 1.4) * 0.25;
    }
  });
  return (
    <group ref={group} position={position}>
      <mesh position={[0, 0.95, 0]} castShadow><capsuleGeometry args={[0.55, 0.8, 8, 16]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.75} /></mesh>
      <mesh position={[0, 0.8, 0.42]}><sphereGeometry args={[0.36, 16, 12]} />
        <meshStandardMaterial color="#ddd6fe" /></mesh>
      {[-0.34, 0.34].map((x) => (
        <mesh key={x} position={[x, 1.95, 0]} rotation={[0, 0, x > 0 ? -0.4 : 0.4]} castShadow>
          <coneGeometry args={[0.13, 0.5, 10]} /><meshStandardMaterial color="#fbbf24" /></mesh>
      ))}
      <mesh position={[-0.2, 1.45, 0.5]}><sphereGeometry args={[0.1, 12, 10]} />
        <meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0.2, 1.45, 0.5]}><sphereGeometry args={[0.1, 12, 10]} />
        <meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[-0.2, 1.45, 0.59]}><sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color="#1c1917" /></mesh>
      <mesh position={[0.2, 1.45, 0.59]}><sphereGeometry args={[0.045, 8, 8]} />
        <meshStandardMaterial color="#1c1917" /></mesh>
      {[-0.72, 0.72].map((x) => (
        <mesh key={x} position={[x, 1.05, 0]} rotation={[0, 0, x > 0 ? -0.7 : 0.7]} castShadow>
          <capsuleGeometry args={[0.15, 0.55, 4, 8]} /><meshStandardMaterial color="#7c3aed" /></mesh>
      ))}
    </group>
  );
}

export function Dino({ position, color = "#4ade80", scale = 1, rotationY = 0 }:
  { position: [number, number, number]; color?: string; scale?: number; rotationY?: number }) {
  const head = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (head.current) head.current.rotation.z = Math.sin(clock.elapsedTime * 0.8 + position[0]) * 0.08;
  });
  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.5, 0]} castShadow><capsuleGeometry args={[0.95, 1.7, 8, 16]} />
        <meshStandardMaterial color={color} roughness={0.85} /></mesh>
      <group ref={head} position={[0, 2, 1.4]}>
        <mesh position={[0, 0.75, 0.35]} rotation={[0.5, 0, 0]} castShadow>
          <capsuleGeometry args={[0.32, 1.5, 6, 12]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
        <mesh position={[0, 1.75, 0.85]} castShadow><sphereGeometry args={[0.42, 16, 12]} />
          <meshStandardMaterial color={color} roughness={0.85} /></mesh>
        <mesh position={[-0.17, 1.88, 1.2]}><sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#1c1917" /></mesh>
        <mesh position={[0.17, 1.88, 1.2]}><sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#1c1917" /></mesh>
      </group>
      <mesh position={[0, 1.45, -2]} rotation={[1.15, 0, 0]} castShadow>
        <coneGeometry args={[0.5, 2.4, 12]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
      {([[-0.65, 1], [0.65, 1], [-0.65, -1], [0.65, -1]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.55, z]} castShadow>
          <capsuleGeometry args={[0.3, 0.7, 4, 10]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      ))}
    </group>
  );
}

export function House({ position, wall = "#fef3c7", roof = "#b45309", width = 10, depth = 8, height = 3.4 }:
  { position: [number, number, number]; wall?: string; roof?: string; width?: number; depth?: number; height?: number }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} /><meshStandardMaterial color={wall} roughness={0.9} /></mesh>
      <mesh position={[0, height + 1.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[Math.max(width, depth) * 0.78, 2.3, 4]} />
        <meshStandardMaterial color={roof} roughness={0.9} flatShading /></mesh>
      <mesh position={[0, 1.15, depth / 2 + 0.03]}><boxGeometry args={[1.3, 2.3, 0.08]} />
        <meshStandardMaterial color="#78350f" /></mesh>
      {[-width / 4, width / 4].map((x) => (
        <mesh key={x} position={[x, 1.9, depth / 2 + 0.03]}><boxGeometry args={[1.5, 1.2, 0.08]} />
          <meshStandardMaterial color="#bae6fd" emissive="#fde68a" emissiveIntensity={0.35} /></mesh>
      ))}
    </group>
  );
}

export function PlaneModel() {
  return (
    <group>
      <mesh position={[0, 0, -1]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.85, 5.5, 8, 16]} /><meshStandardMaterial color="#f8fafc" roughness={0.35} /></mesh>
      <mesh position={[0, -0.25, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <capsuleGeometry args={[0.88, 4.6, 8, 16]} /><meshStandardMaterial color="#16a34a" roughness={0.4} /></mesh>
      <mesh position={[0, 0.45, -3.4]}><sphereGeometry args={[0.62, 18, 12]} />
        <meshStandardMaterial color="#0ea5e9" roughness={0.15} metalness={0.2} /></mesh>
      <mesh position={[0, -0.15, 0.4]} castShadow><boxGeometry args={[9.5, 0.14, 1.5]} />
        <meshStandardMaterial color="#16a34a" roughness={0.45} /></mesh>
      <mesh position={[0, 0.9, 3.1]} castShadow><boxGeometry args={[0.14, 1.9, 1.1]} />
        <meshStandardMaterial color="#15803d" roughness={0.45} /></mesh>
      <mesh position={[0, 0.35, 3.3]}><boxGeometry args={[3.4, 0.12, 0.9]} />
        <meshStandardMaterial color="#16a34a" /></mesh>
      {[-2.6, 2.6].map((x) => (
        <mesh key={x} position={[x, -0.75, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.42, 1.1, 6, 12]} /><meshStandardMaterial color="#334155" /></mesh>
      ))}
    </group>
  );
}

export function CarModel({ color = "#dc2626" }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[1.9, 0.65, 4.2]} />
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.25} /></mesh>
      <mesh position={[0, 1.12, 0.15]} castShadow><boxGeometry args={[1.7, 0.62, 2.1]} />
        <meshStandardMaterial color="#bae6fd" roughness={0.15} metalness={0.2} /></mesh>
      <mesh position={[0, 1.46, 0.15]}><boxGeometry args={[1.78, 0.1, 2.2]} />
        <meshStandardMaterial color={color} roughness={0.3} /></mesh>
      {([[-0.85, -1.35], [0.85, -1.35], [-0.85, 1.35], [0.85, 1.35]] as [number, number][]).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.36, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.28, 18]} /><meshStandardMaterial color="#1c1917" roughness={0.9} /></mesh>
      ))}
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.62, -2.12]}><sphereGeometry args={[0.16, 12, 10]} />
          <meshStandardMaterial color="#fef08a" emissive="#facc15" emissiveIntensity={0.7} /></mesh>
      ))}
    </group>
  );
}

export function Diamond({ position }: { position: [number, number, number] }) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = clock.elapsedTime * 1.6;
      group.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2.4) * 0.18;
    }
  });
  const material = useMemo(() => new MeshStandardMaterial({
    color: "#67e8f9", emissive: "#0891b2", emissiveIntensity: 0.85,
    roughness: 0.05, metalness: 0.1, flatShading: true,
  }), []);
  return (
    <group ref={group} position={position}>
      <mesh material={material} castShadow><octahedronGeometry args={[0.85, 0]} /></mesh>
      <pointLight color="#22d3ee" intensity={18} distance={9} />
    </group>
  );
}

export function Coconut({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[0.26, 14, 12]} /><meshStandardMaterial color="#65a30d" roughness={0.8} />
    </mesh>
  );
}
