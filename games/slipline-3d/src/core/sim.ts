// Pure Slipline clone sim: graph driving, swipe-at-junction queue,
// police sight cones blocked by buildings, eye/bust meters, EXIT unseen.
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
export interface GameState {
  lane: number; laneTarget: number; traffic: Traffic[]; crashCooldown: number;
  level: number; time: number; player: Agent; police: Police[];
  queue: Turn | null; queueCycle: number; queuedTo: number | null;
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
  return { poly, minX, maxX, minY, maxY };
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
export function routeGuidance(g: GameState): { turn: Turn; angle: number; to: number } | null {
  const p = g.player;
  const goal = exitLocked(g)
    ? nearestNode(p.x - Math.cos(p.heading) * 300, p.y - Math.sin(p.heading) * 300)
    : g.exitId;
  const nxt = bfsNext(p.to, goal);
  if (nxt === null) return null;
  const opt = (adj.get(p.to) ?? []).find((a) => a.to === nxt);
  if (!opt) return null;
  const rel = relAngle(p.heading, opt.angle);
  return { turn: Math.abs(rel) < 0.35 ? "straight" : rel > 0 ? "left" : "right",
    angle: opt.angle, to: nxt };
}
export function routePath(g: GameState): { x: number; y: number }[] {
  const start = g.player.to, goal = g.exitId;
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
  return [{ x: g.player.x, y: g.player.y },
    ...ids.map((id) => { const n = nodeById.get(id)!; return { x: n.x, y: n.y }; })];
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
  return { lane: 1, laneTarget: 1, traffic, crashCooldown: 0,
    level: levelIdx, time: 0, player, police, queue: null, queueCycle: 0, queuedTo: null,
    eye: 0, bust: 0, spotted: false, searching: false, loseTimer: 0, searchTimer: 0,
    exitId, phase: "intro", score: 0, spottedCount: 0, nearMisses: 0, drift: 0,
    message: "", auto: false, nearMissCooldown: 0 };
}
export function swipe(g: GameState, turn: Turn) {
  // Far from junction: lane weave. Near junction: queue the turn.
  const distJ = g.player.len - g.player.dist;
  if ((turn === "left" || turn === "right") && distJ > 95) {
    g.laneTarget = Math.max(-1, Math.min(1, g.laneTarget + (turn === "left" ? 1 : -1)));
    g.message = turn === "left" ? "◀ LANE" : "LANE ▶";
    return;
  }
  queueTurn(g, turn);
}
export function queueTurn(g: GameState, turn: Turn) {
  if (g.queue === turn && (turn === "left" || turn === "right")) g.queueCycle++;
  else { g.queue = turn; g.queueCycle = 0; }
  const p = g.player;
  const pick = pickTurn(p.to, p.heading, p.from, g.queue, g.queueCycle);
  g.queuedTo = pick ? pick.to : null;
}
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
export function stepGame(g: GameState, dt: number, rng: () => number) {
  if (g.phase !== "playing") return;
  g.time += dt;
  const p = g.player;
  // player speed: cruise, slow near junction if turning queued
  const distToJunction = p.len - p.dist;
  const turning = g.queue === "left" || g.queue === "right" || g.queue === "uturn";
  const targetSpeed = turning && distToJunction < 55 ? TUNING.playerCorner + 8 : TUNING.playerCruise;
  p.speed += Math.sign(targetSpeed - p.speed) * Math.min(Math.abs(targetSpeed - p.speed), TUNING.accel * dt);
  const prevTo = p.to;
  advanceAgent(p, dt, (node, heading, cameFrom) => {
    if (node === g.exitId && !exitLocked(g)) { g.phase = "escaped"; g.score += 500; }
    const pick = pickTurn(node, heading, cameFrom, g.queue, g.queueCycle);
    if (g.queue && pick && Math.abs(relAngle(heading, pick.angle)) > 0.5) g.drift = 1;
    g.queue = null; g.queueCycle = 0; g.queuedTo = null;
    return pick;
  });
  if (g.phase !== "playing") return;
  void prevTo;
  g.drift = Math.max(0, g.drift - dt * 1.4);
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
      : cop.mode === "follow" ? TUNING.policeCruise + 2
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
  // lanes + traffic
  g.lane += (g.laneTarget - g.lane) * Math.min(1, dt * 5);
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
export function autoDrive(g: GameState) {
  if (!g.auto || g.queue) return;
  const p = g.player;
  if (p.len - p.dist > 90) return;
  const goal = exitLocked(g) ? nearestNode(p.x - Math.cos(p.heading) * 300, p.y - Math.sin(p.heading) * 300) : g.exitId;
  const nxt = bfsNext(p.to, goal);
  if (nxt === null) return;
  const opt = (adj.get(p.to) ?? []).find((a) => a.to === nxt);
  if (!opt) return;
  const rel = relAngle(p.heading, opt.angle);
  queueTurn(g, Math.abs(rel) < 0.35 ? "straight" : rel > 0 ? "left" : "right");
}
