// Animal collision geometry: obstacle construction (with a scoped,
// controller-owned cache), ellipse hit-testing and sign-rect clearance.
// Pure functions over explicit inputs; the cache lives in an
// ObstacleCache instance owned by the controller, never on ctx/catalog.
import { cellCentre } from "../geometry";
import type { CellCoord } from "../geometry";
import { cellType } from "../state/index";
import type { Cell } from "../types";
import type {
  AnimalPeer, CollisionBody, DecorItem, GardenBounds, Obstacle, SignRect,
} from "./types";

export const PLOT_OBSTACLE_RX = 50;
export const PLOT_OBSTACLE_RY = 25;
export const BOY_OBSTACLE_RX = 20;
export const BOY_OBSTACLE_RY = 8;
export const POND_DECOR_DROP_Y = 22;

/** Decor footprints [rx, ry] animals must walk around, never over. */
export const DECOR_FOOTPRINTS: Readonly<Record<string, readonly [number, number]>> = {
  sakura_tree: [36, 12],
  torii: [38, 12],
  bamboo: [32, 12],
  lantern: [15, 7],
  pond: [66, 30],
  paddy: [84, 38],
  fence: [46, 14],
  bush: [32, 12],
  flowers_bush: [30, 12],
  stones: [26, 10],
  rocks: [24, 10],
  flowers: [18, 8],
};

/** Animal body half-extents used for sign clearance, at scale 1. */
export const SIGN_BODY_HALF_WIDTH = 27;
export const SIGN_BODY_HEIGHT = 48;
/** Animal foot ellipse radii at scale 1. */
export const FOOT_RX = 18;
export const FOOT_RY = 6.5;
export const RESOLVE_PASSES = 4;
export const ESCAPE_GUARD = 160;
export const ESCAPE_STEP_X = 11;
export const ESCAPE_STEP_Y = 7;
export const ESCAPE_MIN_DIRECTION = 8;
export const DEER_BACK_OFFSET = 78;

export interface ObstacleSource {
  cells: readonly Cell[];
  frontier: CellCoord;
  decor: readonly DecorItem[];
}

export class ObstacleCache {
  private signature = "";
  private list: Obstacle[] = [];

  get(source: ObstacleSource): Obstacle[] {
    const signature = obstacleSignature(source);
    if (signature === this.signature) return this.list;
    this.signature = signature;
    this.list = buildObstacles(source);
    return this.list;
  }

  clear(): void {
    this.signature = "";
    this.list = [];
  }
}

function obstacleSignature(source: ObstacleSource): string {
  const cells = source.cells
    .map((cell) => `${cell.col},${cell.row}${cellType(cell)[0]}`)
    .join(";");
  const decor = source.decor
    .map((item) => `${item[0]}${Math.round(item[1])},${Math.round(item[2])}`)
    .join(";");
  return `${cells}|${decor}`;
}

export function buildObstacles(source: ObstacleSource): Obstacle[] {
  const list: Obstacle[] = [];
  const addCell = (cell: CellCoord & Pick<Cell, "type">): void => {
    const centre = cellCentre(cell);
    const type = cellType(cell);
    list.push({
      x: centre[0],
      y: centre[1],
      rx: PLOT_OBSTACLE_RX,
      ry: PLOT_OBSTACLE_RY,
      kind: type === "pond" || type === "paddy" ? "water" : "plot",
    });
  };
  source.cells.forEach(addCell);
  addCell(source.frontier);
  // Signs are rect obstacles (see signRects): an ellipse at the board
  // centre let feet stand below it while the body still covered the
  // board, since animals draw above the world layer.
  for (const [name, x, y, width] of source.decor) {
    const footprint = DECOR_FOOTPRINTS[name];
    if (!footprint) continue;
    // Giant Sakura (PR-184): trunk footprint grows with stage.
    const rx = name === "sakura_tree" && width
      ? Math.max(13, width * 0.11) : footprint[0];
    const ry = name === "sakura_tree" && width
      ? Math.max(5, width * 0.04) : footprint[1];
    list.push({
      x,
      y: name === "pond" ? y + POND_DECOR_DROP_Y : y,
      rx,
      ry,
      kind: name === "pond" || name === "paddy" ? "water" : "decor",
    });
  }
  return list;
}

export interface SignGeometry {
  frontierPos: readonly [number, number];
  buySignWorld?: readonly [number, number] | null;
  nameSignWorld?: readonly [number, number] | null;
  nameSignPos: readonly [number, number];
  signWidth: number;
  nameSignWidth: number;
}

export function buildSignRects(geometry: SignGeometry): SignRect[] {
  const buy = geometry.buySignWorld
    ?? [geometry.frontierPos[0], geometry.frontierPos[1] + 24] as const;
  const name = geometry.nameSignWorld ?? geometry.nameSignPos;
  return [
    {
      kind: "buySign",
      x0: buy[0] - geometry.signWidth / 2 - 8,
      x1: buy[0] + geometry.signWidth / 2 + 8,
      y0: buy[1] + 14,
      y1: buy[1] + 76,
    },
    {
      kind: "nameSign",
      x0: name[0] - geometry.nameSignWidth / 2 - 8,
      x1: name[0] + geometry.nameSignWidth / 2 + 8,
      y0: name[1] - 54,
      y1: name[1] + 32,
    },
  ];
}

interface BodyBox {
  halfWidth: number;
  height: number;
}

function bodyBox(body: CollisionBody): BodyBox {
  const scale = body.scale ?? 1;
  return {
    halfWidth: SIGN_BODY_HALF_WIDTH * scale,
    height: SIGN_BODY_HEIGHT * scale,
  };
}

/** Shared sign-box projection: the one bounds test both helpers use. */
function overlapsSign(
  rect: SignRect,
  box: BodyBox,
  x: number,
  y: number,
): boolean {
  return x > rect.x0 - box.halfWidth && x < rect.x1 + box.halfWidth
    && y > rect.y0 && y - box.height < rect.y1;
}

export function inSignRect(
  body: CollisionBody,
  x: number,
  y: number,
  rects: readonly SignRect[],
): boolean {
  const box = bodyBox(body);
  return rects.some((rect) => overlapsSign(rect, box, x, y));
}

export function pushOutOfSigns(
  body: CollisionBody,
  x: number,
  y: number,
  rects: readonly SignRect[],
): [number, number] {
  const box = bodyBox(body);
  let px = x;
  let py = y;
  for (const rect of rects) {
    if (!overlapsSign(rect, box, px, py)) continue;
    // Nearest clear spot: beside the board, or fully below it. Never up
    // onto the plots behind the sign.
    const options: Array<[number, number]> = [
      [rect.x0 - box.halfWidth, py],
      [rect.x1 + box.halfWidth, py],
      [px, rect.y1 + box.height],
    ];
    options.sort((a, b) =>
      Math.hypot(a[0] - px, a[1] - py) - Math.hypot(b[0] - px, b[1] - py));
    px = options[0][0];
    py = options[0][1];
  }
  return [px, py];
}

/** Normalised ellipse distance squared; < 1 means inside. */
export function ellipseDistanceSq(
  x: number,
  y: number,
  obstacle: Obstacle,
  footRx: number,
  footRy: number,
): number {
  const rx = obstacle.rx + footRx;
  const ry = obstacle.ry + footRy;
  const dx = x - obstacle.x;
  const dy = y - obstacle.y;
  return (dx / rx) * (dx / rx) + (dy / ry) * (dy / ry);
}

export function hitsEllipse(
  body: CollisionBody,
  x: number,
  y: number,
  obstacle: Obstacle,
): boolean {
  if (body.kind === "frog" && obstacle.kind === "water") return false;
  const scale = body.scale ?? 1;
  return ellipseDistanceSq(x, y, obstacle, FOOT_RX * scale, FOOT_RY * scale) < 1;
}

export interface ResolveInput {
  obstacles: readonly Obstacle[];
  signRects: readonly SignRect[];
  bounds: GardenBounds;
  boy?: { x: number; y: number } | null;
  /** Other present animals: footprints this body must not overlap. */
  peers?: readonly AnimalPeer[];
}

/** Peer footprint as an obstacle: body foot radii are added by the
 * ellipse test, so rx/ry are the peer's own foot radii (PR-034). */
export function peerObstacle(peer: AnimalPeer): Obstacle {
  const scale = peer.scale ?? 1;
  return {
    x: peer.x, y: peer.y,
    rx: FOOT_RX * scale, ry: FOOT_RY * scale,
    kind: "animal", peerKind: peer.kind,
  };
}

/** True when two animal footprints overlap (normalised distance < 1). */
export function footprintsOverlap(
  a: AnimalPeer & { scale?: number },
  b: AnimalPeer & { scale?: number },
): boolean {
  const scaleA = a.scale ?? 1;
  const scaleB = b.scale ?? 1;
  return ellipseDistanceSq(a.x, a.y, peerObstacle(b),
    FOOT_RX * scaleA, FOOT_RY * scaleA) < 1;
}

interface ResolveState { x: number; y: number }

/**
 * Push a position out of every obstacle (plots, water, decor, boy,
 * other animals) and sign rect. Dense ellipses can oscillate, so
 * after the bounded resolve passes the body escapes outward from
 * the garden centre until fully clear (still on grass). Resolve is
 * idempotent on clear positions: no rest jitter, no oscillation.
 * Non-finite input resolves from the bounds centre, never NaN out.
 */
export function resolveAnimalPos(
  body: CollisionBody,
  pos: { x: number; y: number },
  input: ResolveInput,
): { x: number; y: number } {
  const centreX = (input.bounds.minX + input.bounds.maxX) / 2;
  const centreY = (input.bounds.minY + input.bounds.maxY) / 2;
  const state: ResolveState = {
    x: Number.isFinite(pos.x) ? pos.x : centreX,
    y: Number.isFinite(pos.y) ? pos.y : centreY,
  };
  const obstacles: Obstacle[] = [...input.obstacles];
  if (input.boy) {
    obstacles.push({
      x: input.boy.x, y: input.boy.y,
      rx: BOY_OBSTACLE_RX, ry: BOY_OBSTACLE_RY, kind: "boy",
    });
  }
  for (const peer of input.peers ?? []) {
    if (peer.kind !== body.kind
      && Number.isFinite(peer.x) && Number.isFinite(peer.y)) {
      obstacles.push(peerObstacle(peer));
    }
  }
  resolvePasses(body, state, obstacles, input.signRects);
  escapeOutward(body, state, obstacles, input, centreX, centreY);
  if (body.kind === "deer") {
    // Back clamp last, then re-resolve so the clamp cannot leave
    // the deer inside an obstacle at the back edge (PR-034).
    state.y = Math.min(state.y, input.bounds.minY - DEER_BACK_OFFSET);
    resolvePasses(body, state, obstacles, input.signRects);
    state.y = Math.min(state.y, input.bounds.minY - DEER_BACK_OFFSET);
  }
  return { x: state.x, y: state.y };
}

function resolvePasses(
  body: CollisionBody,
  state: ResolveState,
  obstacles: readonly Obstacle[],
  signRects: readonly SignRect[],
): void {
  const scale = body.scale ?? 1;
  const footRx = FOOT_RX * scale;
  const footRy = FOOT_RY * scale;
  for (let pass = 0; pass < RESOLVE_PASSES; pass++) {
    let moved = false;
    for (const obstacle of obstacles) {
      if (body.kind === "frog" && obstacle.kind === "water") continue;
      const d = ellipseDistanceSq(state.x, state.y, obstacle, footRx, footRy);
      if (d >= 1) continue;
      if (d < 1e-6) {
        // Coincident centres: split deterministically by kind order
        // so two animals on one spot move apart, never jitter.
        if (obstacle.kind === "animal") {
          const side = body.kind > (obstacle.peerKind ?? "") ? 1 : -1;
          state.x = obstacle.x + side * (obstacle.rx + footRx);
        } else {
          state.y = obstacle.y + obstacle.ry + footRy;
        }
        moved = true;
        continue;
      }
      const k = 1 / Math.sqrt(d);
      state.x = obstacle.x + (state.x - obstacle.x) * k;
      state.y = obstacle.y + (state.y - obstacle.y) * k;
      moved = true;
    }
    const [px, py] = pushOutOfSigns(body, state.x, state.y, signRects);
    if (px !== state.x || py !== state.y) {
      state.x = px;
      state.y = py;
      moved = true;
    }
    if (!moved) break;
  }
}

function escapeOutward(
  body: CollisionBody,
  state: ResolveState,
  obstacles: readonly Obstacle[],
  input: ResolveInput,
  centreX: number,
  centreY: number,
): void {
  for (let guard = 0; guard < ESCAPE_GUARD; guard++) {
    [state.x, state.y] = pushOutOfSigns(body, state.x, state.y, input.signRects);
    const hit = obstacles.some(
      (obstacle) => hitsEllipse(body, state.x, state.y, obstacle),
    ) || inSignRect(body, state.x, state.y, input.signRects);
    if (!hit) break;
    let dx = state.x - centreX;
    let dy = (state.y - centreY) * 1.6;
    const magnitude = Math.hypot(dx, dy) || 1;
    if (magnitude < ESCAPE_MIN_DIRECTION) {
      dx = 0;
      dy = 1;
    }
    state.x += (dx / magnitude) * ESCAPE_STEP_X;
    state.y += (dy / magnitude) * ESCAPE_STEP_Y;
  }
}
