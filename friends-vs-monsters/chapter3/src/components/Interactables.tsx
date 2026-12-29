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
  // goToStage clears interactables, including same-stage respawns (guard
  // catch in the museum). Spawn identity changes every goToStage, so
  // depending on it re-registers even when `items` is memo-identical;
  // without this the museum exit prompt died after the first catch.
  const spawn = useGameStore((state) => state.spawn);
  const overlayOpen = useGameStore((state) => state.showChapters || state.paused);

  useEffect(() => {
    register(items);
    return () => register([]);
  }, [items, register, spawn]);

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

  if (!nearest || overlayOpen) return null;
  return (
    <Html
      position={[nearest.position[0], nearest.position[1] + 3.4, nearest.position[2]]}
      center
      distanceFactor={9} zIndexRange={[10, 0]}
      occlude={false}
      style={{ pointerEvents: "none" }}
    >
      <div style={{
        background: "rgba(16,32,44,0.88)", color: "#fff", padding: "6px 14px",
        borderRadius: 999, fontSize: 13, fontWeight: 700, whiteSpace: "nowrap",
        fontFamily: "system-ui, sans-serif",
      }}>
        {nearest.label}
      </div>
    </Html>
  );
}
