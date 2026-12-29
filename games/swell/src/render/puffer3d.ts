import * as THREE from "three";
import { clamp, lerp } from "../core";

// The player: generated photo sprites, slim and puffed states
// crossfaded by size (realism loop pivot, 2026-12-28: council
// verdict was procedural painting cannot reach photo realism).
// Hold = inhale (bubbles converge into the mouth), release =
// exhale (bubbles blow out and rise). Collision circle in
// systems/ is unchanged; the sprite is visual only.

const SLIM_ASPECT = 640 / 207;
const PUFFED_ASPECT = 560 / 436;

function spritePlane(path: string): THREE.Mesh<
  THREE.PlaneGeometry,
  THREE.MeshBasicMaterial
> {
  const texture = new THREE.TextureLoader().load(path);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: texture,
      color: 0xd8ecec,
      transparent: true,
      depthWrite: false,
    }),
  );
}

export class Puffer3D {
  readonly group = new THREE.Group();
  private readonly slim = spritePlane("assets/puffer-slim.webp");
  private readonly puffed = spritePlane("assets/puffer-puffed.webp");
  private readonly bubbles: THREE.InstancedMesh;
  private readonly dummy = new THREE.Object3D();

  constructor() {
    this.slim.renderOrder = 10;
    this.puffed.renderOrder = 11;
    this.group.add(this.slim, this.puffed);

    const bubbleGeo = new THREE.SphereGeometry(1, 12, 9);
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xdff6fa,
      roughness: 0.15,
      metalness: 0,
      transparent: true,
      opacity: 0.38,
    });
    this.bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, 14);
    this.bubbles.renderOrder = 12;
    this.group.add(this.bubbles);
  }

  // radius: visual radius in px. size 0..1 (0 slim, 1 puffed).
  update(
    x: number,
    y: number,
    radius: number,
    size: number,
    pitch: number,
    inhaling: boolean,
    time: number,
  ): void {
    const s = clamp(size, 0, 1);
    this.group.position.set(x, y, 30);
    this.group.rotation.z = pitch;

    const height = radius * 2 * lerp(0.8, 1.05, s);
    const aspect = lerp(SLIM_ASPECT, PUFFED_ASPECT, s);
    const width = height * aspect;
    const puffMix = clamp((s - 0.22) / 0.5, 0, 1);
    for (const [plane, opacity] of [
      [this.slim, 1 - puffMix],
      [this.puffed, puffMix],
    ] as const) {
      plane.scale.set(width, height, 1);
      plane.material.opacity = opacity;
      plane.visible = opacity > 0.01;
    }

    this.updateBreathBubbles(width / 2, radius, inhaling, time);
  }

  private updateBreathBubbles(
    mouthX: number,
    radius: number,
    inhaling: boolean,
    time: number,
  ): void {
    const count = 14;
    for (let i = 0; i < count; i++) {
      const t = (time * (inhaling ? 1.35 : 0.85) + i / count) % 1;
      let x: number;
      let y: number;
      let r: number;
      if (inhaling) {
        x = mouthX + Math.pow(1 - t, 1.6) * radius * 1.5;
        y = Math.sin(i * 2.1) * radius * 0.42 * (1 - t) * (1 - t);
        r = radius * 0.1 * (1 - t * 0.65);
      } else {
        x = mouthX + t * radius * 1.4;
        y = t * t * radius * 1.3 + Math.sin(t * 7 + i * 1.7) * radius * 0.12;
        r = radius * (0.04 + t * 0.09);
      }
      this.dummy.position.set(x, y, 6);
      this.dummy.quaternion.identity();
      this.dummy.scale.setScalar(Math.max(1, r));
      this.dummy.updateMatrix();
      this.bubbles.setMatrixAt(i, this.dummy.matrix);
    }
    this.bubbles.instanceMatrix.needsUpdate = true;
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  dispose(): void {
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const material = obj.material as THREE.MeshBasicMaterial;
        material.map?.dispose();
        material.dispose();
      }
    });
  }
}
