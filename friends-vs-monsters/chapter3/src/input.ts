// Frame-loop input, written by HUD/keyboard, read by Player.
// Mutable by design (60 Hz); not React state.
export const input = {
  moveX: 0, // strafe -1..1
  moveZ: 0, // forward -1..1 (positive = forward)
  jumpQueued: false,
  useQueued: false,
  sprayHeld: false,
  cameraYaw: 0,
  cameraPitch: 0.32,
};

export function queueJump(): void { input.jumpQueued = true; }
export function queueUse(): void { input.useQueued = true; }

// Player world position, written by Player each frame, read by pets,
// camera, interactable proximity and magnetic collectibles.
export const playerPosition = { x: 0, y: 1, z: 6 };
export const playerFacing = { yaw: Math.PI };
// Written by Player each frame; e2e/debug reads grounded state.
export const playerGrounded = { value: false };
