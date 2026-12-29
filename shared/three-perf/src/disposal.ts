import type { Material, Object3D, Texture, WebGLRenderer } from "three";

// JS garbage collection does NOT free GPU buffers. Every geometry,
// material, texture and render target must be disposed explicitly,
// or Safari eventually kills the tab with no error event.

interface Disposable {
  dispose(): void;
}

function isDisposable(value: unknown): value is Disposable {
  return (
    typeof value === "object" &&
    value !== null &&
    "dispose" in value &&
    typeof (value as Disposable).dispose === "function"
  );
}

function disposeMaterial(material: Material): void {
  for (const value of Object.values(material)) {
    if (isDisposable(value)) (value as Texture).dispose();
  }
  material.dispose();
}

/** Dispose every geometry/material/texture under a scene subtree. */
export function disposeObject(root: Object3D): void {
  root.traverse((node) => {
    const mesh = node as Object3D & {
      geometry?: Disposable;
      material?: Material | Material[];
    };
    mesh.geometry?.dispose();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach(disposeMaterial);
    } else if (mesh.material) {
      disposeMaterial(mesh.material);
    }
  });
  root.removeFromParent();
}

/** Full teardown: scene GPU resources plus the renderer itself. */
export function disposeRenderer(
  renderer: WebGLRenderer,
  scene?: Object3D,
): void {
  if (scene) disposeObject(scene);
  renderer.dispose();
  renderer.forceContextLoss();
}
