import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Points,
  PointsMaterial,
} from "three";

let sharedSprite: CanvasTexture | null = null;

/** Soft round sprite so points do not render as squares. */
function roundSprite(): CanvasTexture {
  if (sharedSprite) return sharedSprite;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.4, "rgba(255,255,255,0.6)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  sharedSprite = new CanvasTexture(canvas);
  return sharedSprite;
}

// Pooled particles: one Points draw call, preallocated buffers,
// zero allocation in the frame loop. Spawn overwrites the oldest
// slot (ring buffer), so cost is constant at any spawn rate.

interface ParticleSlot {
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
  vz: number;
}

export interface ParticlePoolOptions {
  readonly capacity?: number;
  readonly color?: number;
  readonly size?: number;
  readonly gravity?: number;
}

const DEFAULT_CAPACITY = 600;

export class ParticlePool {
  readonly points: Points;
  private readonly positions: Float32Array;
  private readonly slots: ParticleSlot[];
  private readonly gravity: number;
  private cursor = 0;
  private aliveCap: number;

  constructor(options: ParticlePoolOptions = {}) {
    const capacity = options.capacity ?? DEFAULT_CAPACITY;
    this.gravity = options.gravity ?? -2.2;
    this.aliveCap = capacity;
    this.positions = new Float32Array(capacity * 3);
    // Park every particle far below the world until spawned.
    for (let i = 0; i < capacity; i += 1) this.positions[i * 3 + 1] = -999;
    this.slots = Array.from({ length: capacity }, () => ({
      life: 0,
      maxLife: 1,
      vx: 0,
      vy: 0,
      vz: 0,
    }));

    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(this.positions, 3),
    );
    const material = new PointsMaterial({
      color: options.color ?? 0xffd98a,
      size: options.size ?? 0.14,
      transparent: true,
      opacity: 0.85,
      blending: AdditiveBlending,
      map: roundSprite(),
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.points = new Points(geometry, material);
    this.points.frustumCulled = false;
  }

  /** Tier particleScale: cap how many slots may be alive. */
  setAliveFraction(fraction: number): void {
    const clamped = Math.min(1, Math.max(0, fraction));
    this.aliveCap = Math.floor(this.slots.length * clamped);
  }

  spawn(
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    lifeSeconds: number,
  ): void {
    if (this.aliveCap === 0) return;
    const index = this.cursor % this.aliveCap;
    this.cursor += 1;
    const slot = this.slots[index];
    slot.life = lifeSeconds;
    slot.maxLife = lifeSeconds;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    this.positions[index * 3] = x;
    this.positions[index * 3 + 1] = y;
    this.positions[index * 3 + 2] = z;
  }

  update(dtSeconds: number): void {
    for (let i = 0; i < this.slots.length; i += 1) {
      const slot = this.slots[i];
      if (slot.life <= 0) continue;
      slot.life -= dtSeconds;
      if (slot.life <= 0) {
        this.positions[i * 3 + 1] = -999;
        continue;
      }
      slot.vy += this.gravity * dtSeconds;
      this.positions[i * 3] += slot.vx * dtSeconds;
      this.positions[i * 3 + 1] += slot.vy * dtSeconds;
      this.positions[i * 3 + 2] += slot.vz * dtSeconds;
    }
    const attribute = this.points.geometry.getAttribute("position");
    attribute.needsUpdate = true;
  }

  dispose(): void {
    this.points.geometry.dispose();
    (this.points.material as PointsMaterial).dispose();
  }
}
