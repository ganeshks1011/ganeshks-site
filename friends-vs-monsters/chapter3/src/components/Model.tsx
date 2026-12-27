import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { SkeletonUtils } from "three-stdlib";

interface ModelProps {
  url: string;
  /** Target height in metres (1 unit = 1 m). Model is scaled to fit. */
  heightMeters: number;
  position?: readonly [number, number, number];
  rotationY?: number;
  /** Procedural idle sway for unrigged models. */
  sway?: boolean;
}

// Loads a GLB, normalizes scale to heightMeters and grounds y=0 at feet.
// Internal Suspense boundary: a loading model must never unmount the
// stage's ground colliders (player would fall through the floor).
export function Model(props: ModelProps) {
  return (
    <Suspense fallback={null}>
      <LoadedModel {...props} />
    </Suspense>
  );
}

function LoadedModel({ url, heightMeters, position = [0, 0, 0], rotationY = 0, sway = false }: ModelProps) {
  const { scene } = useGLTF(url);
  const group = useRef<THREE.Group>(null);

  const normalized = useMemo(() => {
    const clone = SkeletonUtils.clone(scene);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    box.getSize(size);
    const scale = size.y > 0 ? heightMeters / size.y : 1;
    clone.scale.setScalar(scale);
    clone.position.set(
      -(box.min.x + size.x / 2) * scale,
      -box.min.y * scale,
      -(box.min.z + size.z / 2) * scale,
    );
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }, [scene, heightMeters]);

  useFrame(({ clock }) => {
    if (!sway || !group.current) return;
    const t = clock.elapsedTime;
    group.current.position.y = position[1] + Math.sin(t * 2.1) * 0.02; // breathing
    group.current.rotation.z = Math.sin(t * 1.3) * 0.015; // head/body sway
  });

  return (
    <group ref={group} position={[position[0], position[1], position[2]]} rotation={[0, rotationY, 0]}>
      <primitive object={normalized} />
    </group>
  );
}
