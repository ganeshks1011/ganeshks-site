// Shared contracts. The world is a uv grid: u runs up-right on
// screen, v runs up-left. The ball always heads along +u or +v;
// a tap toggles between them. Lane offset is the signed distance
// from a segment centreline, measured along the other axis.

export interface Vec {
  u: number;
  v: number;
}

export type Heading = "u" | "v";
export type Mode = "levels" | "endless" | "daily";
export type Phase =
  | "ready"
  | "playing"
  | "paused"
  | "falling"
  | "gameover"
  | "complete";

export type ModifierId =
  | "sparks"
  | "narrow"
  | "slick"
  | "tempo"
  | "crumbling"
  | "wind"
  | "fork"
  | "sliding"
  | "portal"
  | "lantern";

// A star on the ribbon. Regular stars are worth 1 and sit on a
// sane reachable lane; corner stars are worth 4 and sit at a
// segment apex, rewarding the precise line. (The type keeps its
// v1 name; the collectible changed, the contract did not.)
export interface Spark {
  id: number;
  segmentIndex: number;
  along: number;
  lane: number;
  taken: boolean;
  value: 1 | 4;
  corner: boolean;
}

export interface Segment {
  index: number;
  heading: Heading;
  start: Vec;
  length: number;
  width: number;
  modifier: ModifierId | null;
  // Modifier parameters, meaning depends on the modifier:
  // tempo: speed factor. wind/fork: side sign. sliding/portal:
  // phase or exit segment index. Kept numeric so segments stay
  // plain data that generation, physics and render all share.
  variant: number;
  portalExit: boolean;
  sparks: Spark[];
}

export interface Track {
  seed: string;
  mode: Mode;
  level: number;
  segments: Segment[];
  totalTurns: number;
  finishSegmentIndex: number;
  finishAlong: number;
}

export type TurnTier = "perfect" | "clean" | "edge";

export interface RunRequest {
  mode: Mode;
  level: number;
  seed: string;
  beatScore: number | null;
  fallTurn: number | null;
}
