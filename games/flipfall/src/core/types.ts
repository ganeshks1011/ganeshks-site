// Shared value types. Pure data, no framework imports.
export type GravityDirection = -1 | 1; // 1 = toward floor, -1 = ceiling
export type BlockSide = "floor" | "ceil";
export type GamePhase = "ready" | "playing" | "paused" | "dead";

export interface Layout {
  readonly width: number; // viewport
  readonly height: number;
  readonly left: number; // playfield column (capped on desktop)
  readonly right: number;
  readonly playWidth: number;
  readonly ceilY: number;
  readonly floorY: number;
  readonly playHeight: number;
  readonly playerX: number;
  readonly playerRadius: number;
  readonly scale: number;
}

export interface PlayerState {
  y: number;
  vy: number;
  gravity: GravityDirection;
  squash: number; // 0..1 landing squash, decays
  grounded: boolean;
  trail: TrailPoint[];
}

export interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

export interface Obstacle {
  x: number;
  width: number;
  height: number;
  side: BlockSide;
  passed: boolean;
}

export interface Orb {
  x: number;
  y: number;
  radius: number;
  taken: boolean;
  pulse: number;
}

export interface Star {
  x: number;
  y: number;
  radius: number;
  layer: number; // parallax factor
}

export interface RunStats {
  orbs: number;
  closeCalls: number;
  maxStreak: number;
  flips: number;
}
