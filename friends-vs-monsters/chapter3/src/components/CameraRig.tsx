import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { input, playerPosition } from "../input";

const FOLLOW_DISTANCE = 7.5;
const FOLLOW_HEIGHT = 3.4;
const LOOK_HEIGHT = 1.3; // kid eye height, first person
const PITCH_MIN = -0.15;
const PITCH_MAX = 1.05;
const DRAG_SENSITIVITY = 0.0052;
const FIRST_PERSON_DRAG_SENSITIVITY = 0.0042; // gentle: no motion sickness
const FIRST_PERSON_PITCH_MIN = -0.85;
const FIRST_PERSON_PITCH_MAX = 0.85;

interface CameraRigProps {
  firstPerson?: boolean;
}

// Drag-to-look everywhere (touch + mouse). Pointer lock is never
// required; desktop may click-drag. Camera follows behind the player,
// or sits at eye height in first-person stages (fight/bank/boss).
export function CameraRig({ firstPerson = false }: CameraRigProps) {
  const { gl, camera } = useThree();
  const smoothed = useRef(new THREE.Vector3(0, FOLLOW_HEIGHT, FOLLOW_DISTANCE));

  useEffect(() => {
    input.cameraPitch = firstPerson ? 0 : 0.32;
  }, [firstPerson]);

  useEffect(() => {
    const element = gl.domElement;
    let draggingId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    const look = (clientX: number, clientY: number) => {
      const sensitivity = firstPerson ? FIRST_PERSON_DRAG_SENSITIVITY : DRAG_SENSITIVITY;
      input.cameraYaw -= (clientX - lastX) * sensitivity;
      // First person: drag up looks up. Third person: drag down
      // raises the follow camera. Opposite signs, both intuitive.
      const pitchDelta = (clientY - lastY) * sensitivity * (firstPerson ? -1 : 1);
      input.cameraPitch = THREE.MathUtils.clamp(
        input.cameraPitch + pitchDelta,
        firstPerson ? FIRST_PERSON_PITCH_MIN : PITCH_MIN,
        firstPerson ? FIRST_PERSON_PITCH_MAX : PITCH_MAX,
      );
      lastX = clientX;
      lastY = clientY;
    };
    const down = (event: PointerEvent) => {
      if (event.pointerType === "touch") return; // raw touch path below
      draggingId = event.pointerId; // newest touch always takes over
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (draggingId !== event.pointerId) return;
      look(event.clientX, event.clientY);
    };
    const end = (event: PointerEvent) => {
      if (draggingId === event.pointerId) draggingId = null;
    };
    // Raw touch drag-look: pointer-only input failed on Bujji's iPad.
    let touchId: number | null = null;
    const touchStart = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      if (!touch) return;
      event.preventDefault();
      touchId = touch.identifier;
      lastX = touch.clientX;
      lastY = touch.clientY;
    };
    const touchMove = (event: TouchEvent) => {
      for (const touch of Array.from(event.changedTouches)) {
        if (touch.identifier !== touchId) continue;
        event.preventDefault();
        look(touch.clientX, touch.clientY);
      }
    };
    const touchEnd = (event: TouchEvent) => {
      for (const touch of Array.from(event.changedTouches)) {
        if (touch.identifier === touchId) touchId = null;
      }
    };
    element.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    element.addEventListener("touchstart", touchStart, { passive: false });
    window.addEventListener("touchmove", touchMove, { passive: false });
    window.addEventListener("touchend", touchEnd);
    window.addEventListener("touchcancel", touchEnd);
    return () => {
      element.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      element.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("touchend", touchEnd);
      window.removeEventListener("touchcancel", touchEnd);
    };
  }, [gl, firstPerson]);

  useFrame((_, delta) => {
    const yaw = input.cameraYaw;
    const pitch = input.cameraPitch;
    if (firstPerson) {
      camera.position.set(playerPosition.x, playerPosition.y + LOOK_HEIGHT, playerPosition.z);
      const look = new THREE.Vector3(
        playerPosition.x - Math.sin(yaw) * Math.cos(pitch),
        playerPosition.y + LOOK_HEIGHT + Math.sin(pitch) * 0.6,
        playerPosition.z - Math.cos(yaw) * Math.cos(pitch),
      );
      camera.lookAt(look);
      return;
    }
    const desired = new THREE.Vector3(
      playerPosition.x + Math.sin(yaw) * FOLLOW_DISTANCE * Math.cos(pitch),
      playerPosition.y + FOLLOW_HEIGHT + Math.sin(pitch) * FOLLOW_DISTANCE * 0.55,
      playerPosition.z + Math.cos(yaw) * FOLLOW_DISTANCE * Math.cos(pitch),
    );
    const blend = 1 - Math.exp(-delta * 7);
    smoothed.current.lerp(desired, blend);
    camera.position.copy(smoothed.current);
    camera.lookAt(playerPosition.x, playerPosition.y + LOOK_HEIGHT, playerPosition.z);
  });

  return null;
}
