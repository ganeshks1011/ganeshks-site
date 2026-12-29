// Domain types for characters. Static catalogue config, mutable runtime,
// pure attraction results and collision geometry stay separate: runtime
// is owned by the animal controller, never attached to catalog objects.
import type { Cell } from "../types";

export type AnimalKind =
  | "dog" | "cat" | "coati" | "frog" | "tanuki" | "rabbit" | "deer";

export interface AnimalConfig {
  kind: AnimalKind;
  name: string;
  unlock: number;
  scale: number;
  pad: number;
  phase: number;
  speed: number;
  always?: boolean;
  fav: readonly string[];
  favLabel: string;
  love: string;
}

/** Legacy catalogue name, kept for existing imports. */
export type AnimalDef = AnimalConfig;

export interface Gait {
  top: number;
  cadence: number;
  bob: number;
  lean: number;
  pause: string;
}

export type AnimalPresence =
  | "early" | "staying" | "curious" | "leaving" | "away";

export type AnimalActivity = "walk" | "sniff" | "idle" | "sleep";

export interface AnimalAnchor {
  x: number;
  y: number;
  cell: Cell;
}

export interface AttractionResult {
  cfg: AnimalConfig;
  score: number;
  ripe: number;
  growing: number;
  anchor: AnimalAnchor | null;
  anchorCell: Cell | null;
  state: AnimalPresence;
  present: boolean;
}

export interface AnimalRuntime {
  t: number;
  last: number;
  face: number;
  dirX: number;
  dirY: number;
  prevState?: AnimalPresence;
  leaveUntil?: number;
  lastAnchor?: AnimalAnchor;
  smooth?: { x: number; y: number };
  vx: number;
  vy: number;
  speed: number;
  gait: number;
  /** Bump detour: heading away after hitting an obstacle. */
  bumpUntil?: number;
  bumpVx?: number;
  bumpVy?: number;
}

export interface AnimalFriendRecord {
  met?: number;
  friend?: number;
  grandfathered?: number;
  curiousSeen?: number;
  visits?: number;
  petName?: string;
  hearts?: number;
  fedDay?: string;
  following?: number;
  pettedAt?: number;
}

export type AnimalFriends = Partial<Record<AnimalKind, AnimalFriendRecord>>;

export interface GardenBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** Decor tuple from the garden layout: [name, x, y, width], plus an
 *  optional tint for dug-up decorations (garden/render computeDecor). */
export type DecorItem = readonly [
  name: string, x: number, y: number, w: number, tint?: number,
];

export type ObstacleKind = "plot" | "water" | "decor" | "boy" | "animal";

/** Another present animal's footprint centre (animal-animal collision). */
export interface AnimalPeer {
  kind: string;
  x: number;
  y: number;
  scale?: number;
}

export interface Obstacle {
  x: number;
  y: number;
  rx: number;
  ry: number;
  kind: ObstacleKind;
  /** Set for animal-animal obstacles: deterministic coincident split. */
  peerKind?: string;
}

export interface SignRect {
  kind: "buySign" | "nameSign";
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Anything that collides with obstacles/signs (animals, pest helpers). */
export interface CollisionBody {
  kind: string;
  scale?: number;
}

export interface AnimalSpot {
  x: number;
  y: number;
  face: number;
  dirX: number;
  dirY: number;
  vx: number;
  vy: number;
  state: AnimalActivity;
  speed: number;
  gait: number;
}

export type AnimalPresenceMap = Record<AnimalKind, AttractionResult>;
