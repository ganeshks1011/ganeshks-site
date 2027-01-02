// Pure Slipline clone sim: free-steer player (hold left/right halves,
// auto-accelerate), graph police/traffic, sight cones blocked by
// buildings, eye/bust meters, EXIT unseen. No swipe, no queued turns.
// No DOM, no renderer, no clock: dt and rng injected.
import { TUNING } from "../config/tuning";
import seattle from "../data/seattle.json";

export interface Node { id: number; x: number; y: number; label: string }
export interface Edge { from: number; to: number; street: string; roadClass: string; oneway: boolean }
export interface Level { id: string; name: string; policeCount: number; startNodeId: number; exitNodeIds: number[] }
export const MAP = seattle as unknown as {
  name: string; attribution: string;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
  nodes: Node[]; edges: Edge[]; levels: Level[];
  details: { buildings: [number[], number][]; pois: [number, number, string, string][];
    signals: number[][]; lamps: number[][]; trees: number[][]; parks: number[][][] };
};
export const nodeById = new Map(MAP.nodes.map((n) => [n.id, n]));
export interface Adj { to: number; edge: Edge; angle: number; len: number }
export const adj = new Map<number, Adj[]>();
for (const n of MAP.nodes) adj.set(n.id, []);
for (const e of MAP.edges) {
  const a = nodeById.get(e.from)!, b = nodeById.get(e.to)!;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  adj.get(e.from)!.push({ to: e.to, edge: e, angle: Math.atan2(b.y - a.y, b.x - a.x), len });
  if (!e.oneway) adj.get(e.to)!.push({ to: e.from, edge: e, angle: Math.atan2(a.y - b.y, a.x - b.x), len });
}
export type Turn = "left" | "right" | "straight" | "uturn";
export interface Agent {
  from: number; to: number; dist: number; len: number; speed: number;
  x: number; y: number; heading: number; street: string;
}
export interface Police extends Agent {
  mode: "patrol" | "follow" | "chase" | "search";
  targetNode: number; sees: boolean; lastKnown: { x: number; y: number } | null;
}
export interface Traffic extends Agent { lane: number; hue: number }
export interface DriveInput { steer: -1 | 0 | 1; brake: boolean; nitro: boolean }
export interface GameState {
  lane: number; laneTarget: number; traffic: Traffic[]; crashCooldown: number;
  level: number; time: number; player: Agent; police: Police[];
  input: DriveInput; steerAngle: number; autoAt: number; nitro: number; offRoad: boolean;
  eye: number; bust: number; spotted: boolean; searching: boolean;
  loseTimer: number; searchTimer: number; exitId: number;
  phase: "intro" | "playing" | "escaped" | "busted";
  score: number; spottedCount: number; nearMisses: number; drift: number;
  message: string; auto: boolean; nearMissCooldown: number;
}
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export function relAngle(heading: number, angle: number) { return wrap(angle - heading); }
function makeAgent(from: number, to: number): Agent {
  const a = nodeById.get(from)!, b = nodeById.get(to)!;
  return { from, to, dist: 0, len: Math.hypot(b.x - a.x, b.y - a.y), speed: 0,
    x: a.x, y: a.y, heading: Math.atan2(b.y - a.y, b.x - a.x), street: "" };
}
function bfsNext(start: number, goal: number): number | null {
  if (start === goal) return null;
  const prev = new Map<number, number>([[start, -1]]);
  const q = [start];
  while (q.length) {
    const cur = q.shift()!;
    for (const a of adj.get(cur) ?? []) {
      if (prev.has(a.to)) continue;
      prev.set(a.to, cur);
      if (a.to === goal) {
        let n = goal;
        while (prev.get(n) !== start && prev.get(n) !== -1) n = prev.get(n)!;
        return n;
      }
      q.push(a.to);
    }
  }
  return null;
}
function nearestNode(x: number, y: number): number {
  let best = MAP.nodes[0]!.id, bd = 1e18;
  for (const n of MAP.nodes) { const d = (n.x - x) ** 2 + (n.y - y) ** 2; if (d < bd) { bd = d; best = n.id; } }
  return best;
}
// Line of sight blocked by building footprints (segment vs polygon edges).
function segInt(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number) {
  const d = (bx - ax) * (dy - cy) - (by - ay) * (dx - cx);
  if (Math.abs(d) < 1e-9) return false;
  const t = ((cx - ax) * (dy - cy) - (cy - ay) * (dx - cx)) / d;
  const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / d;
  return t > 0.02 && t < 0.98 && u > 0 && u < 1;
}
const buildingBoxes = MAP.details.buildings.map(([poly]) => {
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (let i = 0; i < poly.length; i += 2) {
    minX = Math.min(minX, poly[i]!); maxX = Math.max(maxX, poly[i]!);
    minY = Math.min(minY, poly[i + 1]!); maxY = Math.max(maxY, poly[i + 1]!);
  }
  let cx = 0, cy = 0; const n = poly.length / 2;
  for (let i = 0; i < poly.length; i += 2) { cx += poly[i]! / n; cy += poly[i + 1]! / n; }
  const shrunk = poly.map((v, i) => i % 2 === 0 ? cx + (v - cx) * 0.78 : cy + (v - cy) * 0.78);
  return { poly, shrunk, cx, cy, minX, maxX, minY, maxY };
});
export function losClear(ax: number, ay: number, bx: number, by: number): boolean {
  for (const { poly, minX, maxX, minY, maxY } of buildingBoxes) {
    if (Math.max(ax, bx) < minX || Math.min(ax, bx) > maxX || Math.max(ay, by) < minY || Math.min(ay, by) > maxY) continue;
    for (let i = 0; i < poly.length; i += 2) {
      const j = (i + 2) % poly.length;
      if (segInt(ax, ay, bx, by, poly[i]!, poly[i + 1]!, poly[j]!, poly[j + 1]!)) return false;
    }
  }
  return true;
}
export function choicesAt(node: number, heading: number, cameFrom: number): Adj[] {
  return (adj.get(node) ?? []).filter((a) => a.to !== cameFrom || (adj.get(node) ?? []).length === 1);
}
export function pickTurn(node: number, heading: number, cameFrom: number, turn: Turn | null, cycle: number): Adj | null {
  const opts = adj.get(node) ?? [];
  if (!opts.length) return null;
  if (turn === "uturn") return opts.find((a) => a.to === cameFrom) ?? opts[0]!;
  const fwd = choicesAt(node, heading, cameFrom);
  if (!fwd.length) return opts[0]!;
  const scored = fwd.map((a) => ({ a, rel: relAngle(heading, a.angle) }));
  if (turn === "left" || turn === "right") {
    const side = scored.filter((s) => turn === "left" ? s.rel > 0.35 : s.rel < -0.35)
      .sort((p, q) => Math.abs(p.rel) - Math.abs(q.rel));
    if (side.length) return side[cycle % side.length]!.a;
    return scored.sort((p, q) => Math.abs(p.rel) - Math.abs(q.rel))[0]!.a;
  }
  return scored.sort((p, q) => Math.abs(p.rel) - Math.abs(q.rel))[0]!.a;
}
export function routeWaypoint(g: GameState): { x: number; y: number; node: number } | null {
  const p = g.player;
  const goal = exitLocked(g)
    ? nearestNode(p.x - Math.cos(p.heading) * 300, p.y - Math.sin(p.heading) * 300)
    : g.exitId;
  const from = nearestNode(p.x, p.y);
  const nxt = bfsNext(from, goal);
  const node = nxt ?? goal;
  const n = nodeById.get(node)!;
  return { x: n.x, y: n.y, node };
}
export function routeGuidance(g: GameState):
  { turn: Turn; angle: number; to: number; dist: number } | null {
  // Aim at a lookahead point on the route polyline, not the far waypoint
  // node: a waypoint behind the car produced U-turn arrows contradicting
  // the road ahead. dist = metres along route to the next junction.
  const pts = routePath(g);
  if (pts.length < 2) return null;
  const LOOKAHEAD = 55;
  let remain = LOOKAHEAD, tx = pts[pts.length - 1]!.x, ty = pts[pts.length - 1]!.y;
  let junctionDist = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (i === 0) junctionDist = Math.hypot(b.x - g.player.x, b.y - g.player.y);
    if (remain <= seg) {
      tx = a.x + (b.x - a.x) * (remain / seg);
      ty = a.y + (b.y - a.y) * (remain / seg);
      break;
    }
    remain -= seg;
  }
  const angle = Math.atan2(ty - g.player.y, tx - g.player.x);
  const rel = relAngle(g.player.heading, angle);
  return { turn: Math.abs(rel) < 0.35 ? "straight" : rel > 0 ? "left" : "right",
    angle, to: g.exitId, dist: junctionDist };
}
export function routePath(g: GameState): { x: number; y: number }[] {
  const start = nearestNode(g.player.x, g.player.y), goal = g.exitId;
  if (start === goal) { // final approach: nearest node is the exit itself
    const exit = nodeById.get(goal)!;
    return [{ x: g.player.x, y: g.player.y }, { x: exit.x, y: exit.y }];
  }
  const prev = new Map<number, number>([[start, -1]]);
  const q = [start];
  while (q.length) {
    const cur = q.shift()!;
    if (cur === goal) break;
    for (const a of adj.get(cur) ?? []) {
      if (prev.has(a.to)) continue;
      prev.set(a.to, cur); q.push(a.to);
    }
  }
  if (!prev.has(goal)) return [];
  const ids: number[] = [];
  for (let n = goal; n !== -1; n = prev.get(n)!) ids.unshift(n);
  const nodes = ids.map((id) => { const n = nodeById.get(id)!; return { x: n.x, y: n.y }; });
  if (nodes.length < 2) return nodes;
  // start at projection on first segment: never route back to nearest node
  const a = nodes[0]!, b = nodes[1]!;
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1,
    ((g.player.x - a.x) * dx + (g.player.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return [{ x: a.x + dx * t, y: a.y + dy * t }, ...nodes.slice(1)];
}
export function createGame(levelIdx: number, rng: () => number): GameState {
  const lv = MAP.levels[Math.min(levelIdx, MAP.levels.length - 1)]!;
  const start = lv.startNodeId;
  const first = (adj.get(start) ?? [])[0]!;
  const player = makeAgent(start, first.to);
  player.street = first.edge.street;
  const exitId = lv.exitNodeIds[0]!;
  const far = MAP.nodes.filter((n) => (adj.get(n.id) ?? []).length > 0 &&
    Math.hypot(n.x - player.x, n.y - player.y) > 320)
    .sort(() => rng() - 0.5);
  const police: Police[] = [];
  for (let i = 0; i < lv.policeCount; i++) {
    const n = far[i % far.length]!;
    const nxt = (adj.get(n.id) ?? [])[0]!;
    police.push({ ...makeAgent(n.id, nxt.to), mode: "patrol", targetNode: n.id, sees: false, lastKnown: null });
  }
  const traffic: Traffic[] = [];
  for (let i = 0; i < 26; i++) {
    const e = MAP.edges[Math.floor(rng() * MAP.edges.length)]!;
    const flip = !e.oneway && rng() > 0.5;
    const a = makeAgent(flip ? e.to : e.from, flip ? e.from : e.to);
    a.dist = rng() * a.len; a.speed = 13 + rng() * 7; a.street = e.street;
    traffic.push({ ...a, lane: rng() > 0.5 ? 1 : -1, hue: rng() });
  }
  return { lane: 0, laneTarget: 0, traffic, crashCooldown: 0,
    level: levelIdx, time: 0, player, police, input: { steer: 0, brake: false, nitro: false },
    steerAngle: 0, autoAt: -1, nitro: 1, offRoad: false,
    eye: 0, bust: 0, spotted: false, searching: false, loseTimer: 0, searchTimer: 0,
    exitId, phase: "intro", score: 0, spottedCount: 0, nearMisses: 0, drift: 0,
    message: "", auto: false, nearMissCooldown: 0 };
}
export function setSteer(g: GameState, steer: -1 | 0 | 1) { g.input.steer = steer; }
export function setBrake(g: GameState, on: boolean) { g.input.brake = on; }
export function setNitro(g: GameState, on: boolean) { g.input.nitro = on; }
function advanceAgent(a: Agent, dt: number, choose: (node: number, heading: number, cameFrom: number) => Adj | null) {
  let remain = a.speed * dt;
  let guard = 0;
  while (remain > 0 && guard++ < 8) {
    const left = a.len - a.dist;
    if (remain < left) { a.dist += remain; remain = 0; break; }
    remain -= left;
    const arrived = a.to, cameFrom = a.from;
    const nxt = choose(arrived, a.heading, cameFrom);
    if (!nxt) { a.dist = a.len; break; }
    a.from = arrived; a.to = nxt.to; a.len = nxt.len; a.dist = 0; a.street = nxt.edge.street;
    a.heading = nxt.angle;
  }
  const A = nodeById.get(a.from)!, B = nodeById.get(a.to)!;
  const t = a.len ? a.dist / a.len : 0;
  a.x = A.x + (B.x - A.x) * t; a.y = A.y + (B.y - A.y) * t;
}
export function exitLocked(g: GameState) { return g.spotted || g.searching || g.eye > 0.02; }

// Nearest road centreline point: gentle assist + off-road drag, no snapping.
const roadSegs = MAP.edges.map((e) => {
  const a = nodeById.get(e.from)!, b = nodeById.get(e.to)!;
  return { e, ax: a.x, ay: a.y, bx: b.x, by: b.y,
    len: Math.hypot(b.x - a.x, b.y - a.y),
    half: e.roadClass === "primary" ? 12 : e.roadClass === "secondary" ? 10 : 8 };
});
export function nearestRoad(x: number, y: number) {
  let best = roadSegs[0]!, bd = 1e18, bt = 0, bx = x, by = y;
  for (const seg of roadSegs) {
    const dx = seg.bx - seg.ax, dy = seg.by - seg.ay;
    const t = Math.max(0, Math.min(1, ((x - seg.ax) * dx + (y - seg.ay) * dy) / (seg.len * seg.len)));
    const px = seg.ax + dx * t, py = seg.ay + dy * t;
    const d = (x - px) ** 2 + (y - py) ** 2;
    if (d < bd) { bd = d; best = seg; bt = t; bx = px; by = py; }
  }
  return { seg: best, dist: Math.sqrt(bd), t: bt, x: bx, y: by };
}
function pointInPoly(x: number, y: number, poly: number[]) {
  let inside = false;
  for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) {
    const xi = poly[i]!, yi = poly[i + 1]!, xj = poly[j]!, yj = poly[j + 1]!;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function collideBuildings(g: GameState) {
  const p = g.player;
  for (const b of buildingBoxes) {
    if (p.x < b.minX || p.x > b.maxX || p.y < b.minY || p.y > b.maxY) continue;
    if (!pointInPoly(p.x, p.y, b.shrunk)) continue;
    // push radially out from centroid until clear of the footprint
    let dx = p.x - b.cx, dy = p.y - b.cy;
    const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    for (let k = 0; k < 40 && pointInPoly(p.x, p.y, b.shrunk); k++) {
      p.x += dx * 1.2; p.y += dy * 1.2;
    }
    if (p.speed > 11) { p.speed = 11; g.message = "CRASH"; }
    return;
  }
}
function drivePlayer(g: GameState, dt: number) {
  const p = g.player, input = g.input;
  // steering wheel angle eases toward held side, release straightens
  g.steerAngle += (input.steer - g.steerAngle) * Math.min(1, dt * TUNING.steerResponse);
  const road = nearestRoad(p.x, p.y);
  g.offRoad = road.dist > road.seg.half + 2.5;
  const usingNitro = input.nitro && g.nitro > 0.02 && !input.brake;
  g.nitro = Math.max(0, Math.min(1,
    g.nitro + (usingNitro ? -TUNING.nitroDrain : TUNING.nitroRegen) * dt));
  let target: number = input.brake ? TUNING.brakeSpeed
    : usingNitro ? TUNING.nitroSpeed : TUNING.playerCruise;
  if (g.offRoad) target = Math.min(target, TUNING.offRoadSpeed);
  target -= Math.abs(g.steerAngle) * Math.min(9, p.speed * 0.22); // scrub in hard turns
  const rate = input.brake ? 34 : TUNING.accel;
  p.speed += Math.sign(target - p.speed) * Math.min(Math.abs(target - p.speed), rate * dt);
  // yaw: less at crawl, full at cruise, calmer at nitro speed
  const yawK = Math.min(1, p.speed / 16) * (1 - Math.max(0, p.speed - 34) * 0.008);
  p.heading += g.steerAngle * TUNING.steerRate * yawK * dt;
  p.x += Math.cos(p.heading) * p.speed * dt;
  p.y += Math.sin(p.heading) * p.speed * dt;
  if (g.offRoad && road.dist > road.seg.half + 7) { // soft wall back to street
    const pull = Math.min(1, dt * 1.6);
    p.x += (road.x - p.x) * pull * 0.24;
    p.y += (road.y - p.y) * pull * 0.24;
  }
  collideBuildings(g);
  p.from = road.seg.e.from; p.to = road.seg.e.to;
  p.len = road.seg.len; p.dist = road.t * road.seg.len; p.street = road.seg.e.street;
  g.drift = Math.abs(g.steerAngle) > 0.82 && p.speed > 24
    ? Math.min(1, g.drift + dt * 2.4) : Math.max(0, g.drift - dt * 1.8);
  const exit = nodeById.get(g.exitId)!;
  if (!exitLocked(g) && Math.hypot(p.x - exit.x, p.y - exit.y) < 19) {
    g.phase = "escaped"; g.score += 500;
  }
}
export function stepGame(g: GameState, dt: number, rng: () => number) {
  if (g.phase !== "playing") return;
  g.time += dt;
  const p = g.player;
  drivePlayer(g, dt);
  if (g.phase !== "playing") return;
  // police perception
  let anySees = false, closestSeen = 1e9;
  for (const cop of g.police) {
    const dx = p.x - cop.x, dy = p.y - cop.y, d = Math.hypot(dx, dy);
    const ang = Math.abs(relAngle(cop.heading, Math.atan2(dy, dx)));
    cop.sees = d < TUNING.coneRange && (ang < TUNING.coneHalfAngle || d < 26) && losClear(cop.x, cop.y, p.x, p.y);
    if (cop.sees) { anySees = true; closestSeen = Math.min(closestSeen, d); cop.lastKnown = { x: p.x, y: p.y }; }
  }
  if (anySees) {
    const closeness = 1.6 - Math.min(1, closestSeen / TUNING.coneRange);
    g.eye = Math.min(1, g.eye + dt / TUNING.eyeFillSec * closeness);
    g.loseTimer = 0;
    if (g.eye >= 1 && !g.spotted) { g.spotted = true; g.searching = false; g.spottedCount++; g.message = "SPOTTED"; }
  } else {
    g.eye = Math.max(0, g.eye - dt / TUNING.eyeDrainSec);
    if (g.spotted) {
      g.loseTimer += dt;
      if (g.loseTimer > TUNING.loseSightSec) {
        g.spotted = false; g.searching = true; g.searchTimer = TUNING.searchSec;
        g.eye = 0; g.message = "LOST THEM"; g.score += 150;
      }
    } else if (g.searching) {
      g.searchTimer -= dt;
      if (g.searchTimer <= 0) { g.searching = false; g.message = "CLEAR"; }
    }
  }
  // bust meter
  const tailing = g.police.some((c) => c.sees && Math.hypot(p.x - c.x, p.y - c.y) < TUNING.bustRange);
  if (g.spotted && tailing) g.bust = Math.min(1, g.bust + dt / TUNING.bustFillSec);
  else g.bust = Math.max(0, g.bust - dt / TUNING.bustDrainSec);
  if (g.bust >= 1) { g.phase = "busted"; return; }
  // near miss
  g.nearMissCooldown -= dt;
  if (g.nearMissCooldown <= 0 && g.police.some((c) => !c.sees && Math.hypot(p.x - c.x, p.y - c.y) < 20)) {
    g.nearMisses++; g.score += 75; g.nearMissCooldown = 3; g.message = "NEAR MISS +75";
  }
  // police movement
  const edge = TUNING.policeChaseEdge[Math.min(g.level, 4)]!;
  for (const cop of g.police) {
    cop.mode = cop.sees && g.eye > 0.15 ? (g.spotted ? "chase" : "follow")
      : g.searching && cop.lastKnown ? "search" : "patrol";
    const want = cop.mode === "chase" ? TUNING.playerCruise + edge
      : cop.mode === "follow" ? TUNING.policeCruise + 1
      : cop.mode === "search" ? TUNING.policeCruise : TUNING.policeCruise - 7;
    cop.speed += Math.sign(want - cop.speed) * Math.min(Math.abs(want - cop.speed), 18 * dt);
    advanceAgent(cop, dt, (node, heading, cameFrom) => {
      if (cop.mode === "chase" || cop.mode === "follow") {
        const goal = nearestNode(p.x + Math.cos(p.heading) * 40, p.y + Math.sin(p.heading) * 40);
        const nxt = bfsNext(node, goal);
        const direct = (adj.get(node) ?? []).find((a) => a.to === nxt);
        if (direct) return direct;
        return pickTurn(node, heading, cameFrom, null, 0);
      }
      if (cop.mode === "search" && cop.lastKnown) {
        const nxt = bfsNext(node, nearestNode(cop.lastKnown.x, cop.lastKnown.y));
        const direct = (adj.get(node) ?? []).find((a) => a.to === nxt);
        if (direct && rng() > 0.25) return direct;
      }
      const opts = choicesAt(node, heading, cameFrom);
      return opts[Math.floor(rng() * opts.length)] ?? pickTurn(node, heading, cameFrom, null, 0);
    });
  }
  // traffic
  g.crashCooldown -= dt;
  for (const t of g.traffic) {
    advanceAgent(t, dt, (node, heading, cameFrom) => {
      const opts = choicesAt(node, heading, cameFrom);
      return opts[Math.floor(rng() * opts.length)] ?? pickTurn(node, heading, cameFrom, null, 0);
    });
    const d = Math.hypot(p.x - t.x, p.y - t.y);
    const sameDir = Math.abs(relAngle(p.heading, t.heading)) < 0.6;
    if (d < 7.5 && g.crashCooldown <= 0) {
      p.speed = Math.min(p.speed, 9); g.crashCooldown = 2.5; g.message = "CRASH";
      g.bust = Math.min(1, g.bust + (g.spotted ? 0.12 : 0));
    } else if (sameDir && d < 13 && d >= 7.5 && p.speed > t.speed + 12 && g.nearMissCooldown <= 0) {
      g.nearMisses++; g.score += 60; g.nearMissCooldown = 2; g.message = "TRAFFIC NEAR MISS +60";
    }
  }
  // police ram/block: alongside chase cop pressures bust, never instant
  const rammer = g.police.some((c) => c.mode === "chase" && Math.hypot(p.x - c.x, p.y - c.y) < 16);
  if (rammer && g.spotted) g.bust = Math.min(1, g.bust + dt * 0.05);
  g.score += dt * 2;
}
// Deterministic staging for captures/e2e (natural chase is unreachable
// at SwiftShader frame rates): player mid longest edge at cruise, cop[0]
// exactly `copDist` behind on the same edge (null = all police far away,
// clear play), other police/traffic parked far off, optional traffic
// ahead. Caller freezes stepping; positions are exact, not approximate.
export function stageChase(g: GameState, copDist: number | null, trafficAhead = false) {
  // Densest long edge (representative downtown street, buildings around
  // the hero), so staged captures prove occlusion/guidance, not waterfront.
  let best = MAP.edges[0]!, bestLen = 0, bestScore = -1;
  for (const e of MAP.edges) {
    const a = nodeById.get(e.from)!, b = nodeById.get(e.to)!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 120) continue;
    const px = a.x + (b.x - a.x) * 0.7, py = a.y + (b.y - a.y) * 0.7;
    const density = buildingBoxes.filter((box) =>
      Math.hypot(box.cx - px, box.cy - py) < 100).length;
    const score = density + len / 1000;
    if (score > bestScore) { bestScore = score; bestLen = len; best = e; }
  }
  const A = nodeById.get(best.from)!, B = nodeById.get(best.to)!;
  const heading = Math.atan2(B.y - A.y, B.x - A.x);
  const placeOnEdge = (agent: Agent, dist: number) => {
    agent.from = best.from; agent.to = best.to; agent.len = bestLen;
    agent.dist = dist; agent.heading = heading; agent.street = best.street;
    const t = dist / bestLen;
    agent.x = A.x + (B.x - A.x) * t; agent.y = A.y + (B.y - A.y) * t;
  };
  const playerDist = Math.max(bestLen * 0.62,
    Math.min(bestLen - 24, (copDist ?? 0) + 24));
  placeOnEdge(g.player, playerDist);
  g.player.speed = TUNING.playerCruise;
  const farNode = MAP.nodes.reduce((far, n) =>
    Math.hypot(n.x - g.player.x, n.y - g.player.y) >
    Math.hypot(far.x - g.player.x, far.y - g.player.y) ? n : far, MAP.nodes[0]!);
  g.police.forEach((cop, i) => {
    if (i === 0 && copDist !== null) {
      placeOnEdge(cop, playerDist - copDist);
      cop.speed = TUNING.playerCruise; cop.mode = "chase"; cop.sees = true;
    } else {
      cop.x = farNode.x + i * 9; cop.y = farNode.y; cop.speed = 0;
      cop.mode = "patrol"; cop.sees = false;
    }
    cop.lastKnown = null;
  });
  g.traffic.forEach((t, i) => {
    if (trafficAhead && i < 2) {
      placeOnEdge(t, Math.min(bestLen - 8, playerDist + 36 + i * 26));
      t.lane = i === 0 ? -1 : 1; t.speed = 15;
    } else { t.x = farNode.x; t.y = farNode.y - 30 - i * 9; t.speed = 0; }
  });
  g.phase = "playing"; g.auto = false; g.time = Math.max(g.time, 4);
  g.spotted = copDist !== null; g.searching = false;
  g.eye = copDist !== null ? 1 : 0; g.bust = copDist !== null ? 0.3 : 0;
  g.input = { steer: 0, brake: false, nitro: false }; g.steerAngle = 0;
  g.message = "";
  return { edge: best.street, playerDist, edgeLen: bestLen };
}
export function autoDrive(g: GameState) {
  if (!g.auto) { return; }
  if (g.time - g.autoAt < 0.12) return; // steering decisions at ~8Hz
  g.autoAt = g.time;
  const p = g.player;
  const pts = routePath(g);
  if (pts.length < 2) return;
  // pure pursuit: target point 30m ahead along route polyline
  let remain = 30, tx = pts[pts.length - 1]!.x, ty = pts[pts.length - 1]!.y;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    const seg = Math.hypot(b.x - a.x, b.y - a.y);
    if (remain <= seg) {
      tx = a.x + (b.x - a.x) * (remain / seg);
      ty = a.y + (b.y - a.y) * (remain / seg);
      break;
    }
    remain -= seg;
  }
  const rel = relAngle(p.heading, Math.atan2(ty - p.y, tx - p.x));
  g.input.steer = rel > 0.07 ? 1 : rel < -0.07 ? -1 : 0;
  g.input.brake = Math.abs(rel) > 0.85 && p.speed > 18;
  g.input.nitro = Math.abs(rel) < 0.12 && g.spotted;
}
