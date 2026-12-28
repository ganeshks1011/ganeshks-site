// Deterministic seeded RNG. Same seed, same ridge, on every
// device: that is what makes challenge links fair.

export type Rng = () => number;

export function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function createRng(seed: string): Rng {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEED_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function randomSeed(rng: Rng = Math.random): string {
  let seed = "";
  for (let i = 0; i < 6; i += 1) {
    seed += SEED_ALPHABET[Math.floor(rng() * SEED_ALPHABET.length)];
  }
  return seed;
}

export function levelSeed(level: number): string {
  return `level-${level}`;
}

export function dailySeed(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `daily-${year}-${month}-${day}`;
}
