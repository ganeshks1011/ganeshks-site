// Shared contracts. Public types first; modules depend on these,
// never on each other's internals.
export type Phase = "ready" | "playing" | "dying" | "dead";
export type DeathCause = "pillar" | "floor" | "ceiling";

export interface Layout {
  w: number;
  h: number;
  unit: number; // h / 700, scales physics px to the viewport
  radiusScale: number;
  orbX: number;
}

export interface OrbState {
  y: number;
  vy: number;
  size: number; // 0 tiny to 1 full swell
}

// Gate positions are fractions of viewport height, so a seed
// plays identically on phone and desktop.
export interface GateSpec {
  number: number;
  gapFrac: number;
  centerFrac: number;
  hasGem: boolean;
  gemOffset: number; // -1..1 across the gap
}

export interface Gate {
  spec: GateSpec;
  x: number;
  passed: boolean;
  minClearance: number;
  gemTaken: boolean;
}

export interface GateGeometry {
  gapTop: number;
  gapBottom: number;
  centerY: number;
  gapHeight: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  age: number;
  radius: number;
  color: string;
}

export interface Floater {
  text: string;
  x: number;
  y: number;
  color: string;
  size: number;
  age: number;
  life: number;
}

export interface DeathInfo {
  cause: DeathCause;
  gate: number;
  tier: number;
  line: string;
  score: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
