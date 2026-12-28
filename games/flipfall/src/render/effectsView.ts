import { Text } from "./pixi";
import type { Rng } from "../core";
import { EntityViewBase } from "./viewBase";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  radius: number;
  color: string;
}

interface Floater {
  text: Text;
  life: number;
}

const PARTICLE_GRAVITY = 900;
const FLOATER_RISE = 46;
const FLOATER_DECAY = 0.9;
const MAX_PARTICLES = 240;

// Particles and floating score text. Owns its runtime state;
// the app feeds it bursts from game events.
export class EffectsView extends EntityViewBase {
  private particles: Particle[] = [];
  private floaters: Floater[] = [];
  private shakePx = 0;
  reducedMotion = false;

  constructor(private readonly rng: Rng) {
    super();
  }

  burst(x: number, y: number, color: string, count: number, power: number): void {
    const total = this.reducedMotion ? Math.ceil(count / 3) : count;
    for (let i = 0; i < total && this.particles.length < MAX_PARTICLES; i++) {
      const angle = this.rng() * Math.PI * 2;
      const velocity = (0.3 + this.rng()) * power;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        life: 1,
        decay: 1.4 + this.rng(),
        radius: 2 + this.rng() * 4,
        color,
      });
    }
  }

  ring(x: number, y: number, color: string): void {
    // A short expanding ring reads as the flip impulse.
    for (let i = 0; i < 14; i++) {
      const angle = (i / 14) * Math.PI * 2 + this.rng() * 0.35;
      const distance = 14 + this.rng() * 10;
      const speed = 70 + this.rng() * 70;
      this.particles.push({
        x: x + Math.cos(angle) * distance,
        y: y + Math.sin(angle) * distance,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.4,
        decay: 2.2,
        radius: 1.8 + this.rng() * 1.8,
        color,
      });
    }
  }

  floater(x: number, y: number, label: string, color: string, scale: number): void {
    const text = new Text({
      text: label,
      style: {
        fontFamily: "system-ui, sans-serif",
        fontSize: Math.round(19 * scale),
        fontWeight: "900",
        fill: color,
        stroke: { color: 0x000000, width: 3, alpha: 0.35 },
      },
    });
    text.anchor.set(0.5);
    text.position.set(x, y);
    this.container.addChild(text);
    this.floaters.push({ text, life: 1 });
  }

  shake(amount: number): void {
    if (!this.reducedMotion) this.shakePx = Math.max(this.shakePx, amount);
  }

  // Returns the stage offset for this frame (screen shake).
  update(dt: number): { x: number; y: number } {
    this.particles = this.particles.filter((particle) => {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += PARTICLE_GRAVITY * dt;
      particle.life -= particle.decay * dt;
      return particle.life > 0;
    });
    this.floaters = this.floaters.filter((floater) => {
      floater.text.y -= FLOATER_RISE * dt;
      floater.life -= dt * FLOATER_DECAY;
      floater.text.alpha = Math.max(0, floater.life);
      if (floater.life <= 0) floater.text.destroy();
      return floater.life > 0;
    });
    this.shakePx = Math.max(0, this.shakePx - dt * 42);
    if (this.shakePx <= 0) return { x: 0, y: 0 };
    return {
      x: (this.rng() - 0.5) * this.shakePx,
      y: (this.rng() - 0.5) * this.shakePx,
    };
  }

  render(): void {
    const g = this.graphics;
    g.clear();
    for (const particle of this.particles) {
      g.circle(particle.x, particle.y, particle.radius).fill({
        color: particle.color,
        alpha: Math.max(0, particle.life),
      });
    }
  }

  override destroy(): void {
    for (const floater of this.floaters) floater.text.destroy();
    this.floaters = [];
    this.particles = [];
    super.destroy();
  }
}
