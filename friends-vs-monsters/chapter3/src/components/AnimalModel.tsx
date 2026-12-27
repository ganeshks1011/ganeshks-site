import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { SkeletonUtils } from "three-stdlib";

interface AnimalModelProps {
  url: string;
  heightMeters: number;
  /** True while the animal is moving: Walk crossfades in, else Idle. */
  walking: boolean;
  /** Increment to trigger Eat/Trumpet-style interact clip if present. */
  interactSignal?: number;
}

const CROSSFADE_SECONDS = 0.3;

// Realistic animal GLB (AGENTS.md animal rules): scale-normalized,
// y=0 at feet, Idle/Walk crossfade via useAnimations when rigged,
// procedural breathing/sway when the model has no clips.
export function AnimalModel(props: AnimalModelProps) {
  return (
    <Suspense fallback={null}>
      <LoadedAnimalModel {...props} />
    </Suspense>
  );
}

function LoadedAnimalModel({ url, heightMeters, walking, interactSignal = 0 }: AnimalModelProps) {
  const { scene, animations } = useGLTF(url);
  const group = useRef<THREE.Group>(null);
  const rigged = animations.length > 0;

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

  const { actions, names } = useAnimations(animations, group);
  const pickClip = (wanted: string[]): THREE.AnimationAction | null => {
    for (const name of names) {
      if (wanted.some((word) => name.toLowerCase().includes(word))) return actions[name] ?? null;
    }
    return null;
  };

  useEffect(() => {
    if (!rigged) return;
    const walk = pickClip(["walk", "run", "trot"]);
    const idle = pickClip(["idle", "stand", "breath"]) ?? (names[0] ? actions[names[0]] : null);
    const next = walking && walk ? walk : idle;
    if (!next) return;
    next.reset().fadeIn(CROSSFADE_SECONDS).play();
    return () => { next.fadeOut(CROSSFADE_SECONDS); };
    // pickClip reads stable animation data for this model
     
  }, [rigged, walking, actions, names]);

  useEffect(() => {
    if (!rigged || interactSignal === 0) return;
    const clip = pickClip(["eat", "trumpet", "attack", "jump", "greet"]);
    if (!clip) return;
    clip.reset().setLoop(THREE.LoopOnce, 1).fadeIn(CROSSFADE_SECONDS).play();
     
  }, [interactSignal, rigged]);

  useFrame(({ clock }) => {
    if (rigged || !group.current) return;
    const t = clock.elapsedTime;
    const breathe = 1 + Math.sin(t * 2.1) * 0.012;
    group.current.scale.set(1, breathe, 1);
    group.current.rotation.z = Math.sin(t * 1.3) * 0.015;
    if (walking) group.current.position.y = Math.abs(Math.sin(t * 7)) * 0.05; // happy hop-walk
  });

  return (
    <group ref={group}>
      <primitive object={normalized} />
    </group>
  );
}
