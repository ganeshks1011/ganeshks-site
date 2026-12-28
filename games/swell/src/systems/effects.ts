import type { Floater, Layout, Particle } from "../core";

// Pure particle/floater stepping. Spawning lives in the
// controller, which injects the random source.
export function stepParticles(
  particles: Particle[],
  dt: number,
  layout: Layout,
): Particle[] {
  const alive: Particle[] = [];
  for (const p of particles) {
    p.age += dt;
    if (p.age >= p.life) continue;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 500 * layout.unit * dt;
    p.vx *= Math.exp(-2.2 * dt);
    alive.push(p);
  }
  return alive;
}

export function stepFloaters(
  floaters: Floater[],
  dt: number,
  layout: Layout,
): Floater[] {
  const alive: Floater[] = [];
  for (const f of floaters) {
    f.age += dt;
    f.y -= 46 * layout.unit * dt;
    if (f.age < f.life) alive.push(f);
  }
  return alive;
}

export function decayShake(shake: number, dt: number): number {
  return Math.max(0, shake - dt * 42);
}
