import { useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { input, playerPosition } from "../input";
import { useGameStore, type Interactable } from "../store";

// Registers a stage's interactables, tracks the nearest one each frame,
// fires it on USE (touch button, E, or Enter), and floats its label.
export function Interactables({ items }: { items: Interactable[] }) {
  const register = useGameStore((state) => state.registerInteractables);
  const nearest = useGameStore((state) => state.nearestInteractable);

  useEffect(() => {
    register(items);
    return () => register([]);
  }, [items, register]);

  useFrame(() => {
    const state = useGameStore.getState();
    let best: Interactable | null = null;
    let bestDistance = Infinity;
    for (const item of state.interactables) {
      const dx = playerPosition.x - item.position[0];
      const dz = playerPosition.z - item.position[2];
      const distance = Math.hypot(dx, dz);
      if (distance < item.radius && distance < bestDistance) {
        best = item;
        bestDistance = distance;
      }
    }
    state.setNearestInteractable(best);
    if (input.useQueued) {
      input.useQueued = false;
      best?.onUse();
    }
  });

  if (!nearest) return null;
  return (
    <Html
      position={[nearest.position[0], nearest.position[1] + 2.1, nearest.position[2]]}
      center
      distanceFactor={14}
      occlude={false}
      style={{ pointerEvents: "none" }}
    >
      <div style={{
        background: "rgba(16,32,44,0.88)", color: "#fff", padding: "6px 14px",
        borderRadius: 999, fontSize: 15, fontWeight: 700, whiteSpace: "nowrap",
        fontFamily: "system-ui, sans-serif",
      }}>
        {nearest.label}
      </div>
    </Html>
  );
}
