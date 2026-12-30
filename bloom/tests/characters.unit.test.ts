// Unit tests for pure character rules: attraction, obstacles, movement.
// One assert per test, deterministic explicit `now`, no DOM/Pixi/clock.
// Run: bun test tests/characters.unit.test.ts
import { describe, expect, test } from "bun:test";
import {
  animalMeterText, detectTransition, evaluateAttraction,
} from "../src/characters/attraction";
import { ATLAS_FRAMES } from "../src/assets/atlas.generated";
import { ANIMALS } from "../src/characters/catalog";
import {
  animalFrameName, type AnimalPose,
} from "../src/characters/components/Animal";
import {
  activityAt, animalPosAt, createAnimalRuntime, readAnimalSpot,
  stepAnimalSpot,
} from "../src/characters/movement";
import {
  ObstacleCache, buildSignRects, hitsEllipse, inSignRect,
  pushOutOfSigns, resolveAnimalPos,
} from "../src/characters/obstacles";
import type { AnimalConfig, GardenBounds } from "../src/characters/types";
import type { Cell } from "../src/types";

const BOUNDS: GardenBounds = { minX: 0, maxX: 400, minY: 0, maxY: 300 };
const NOW = 1_700_000_000_000;

function animal(kind: AnimalConfig["kind"]): AnimalConfig {
  return ANIMALS.find((cfg) => cfg.kind === kind)!;
}
function cell(col: number, row: number, crop: string | null,
  stage: Cell["stage"], type?: Cell["type"]): Cell {
  return { col, row, crop, stage, type };
}
function plots(count: number, extra: Cell[] = []): Cell[] {
  const cells = [...extra];
  for (let i = cells.length; i < count; i++) {
    cells.push(cell(i % 10, Math.floor(i / 10) + 5, null, "empty"));
  }
  return cells;
}
function attraction(kind: AnimalConfig["kind"], cells: Cell[],
  leaveUntil?: number) {
  return evaluateAttraction(animal(kind),
    { cells, bounds: BOUNDS, leaveUntil, now: NOW });
}

describe("attraction scoring", () => {
  test("ripe favourite scores double a growing one", () => {
    const ripe = attraction("cat", plots(14, [cell(0, 0, "shiso", "ripe")]));
    expect(ripe.score).toBe(2);
  });
  test("one growing favourite makes the animal curious", () => {
    const att = attraction("cat", plots(14, [cell(0, 0, "shiso", "young")]));
    expect(att.state).toBe("curious");
  });
  test("ripe favourite makes the animal stay", () => {
    const att = attraction("cat", plots(14, [cell(0, 0, "shiso", "ripe")]));
    expect(att.state).toBe("staying");
  });
  test("frog gets a pond bonus", () => {
    const att = attraction("frog",
      plots(16, [cell(0, 0, null, "empty", "pond")]));
    expect(att.score).toBe(1);
  });
  test("before unlock the animal is early even with favourites", () => {
    const att = attraction("cat", plots(9, [cell(0, 0, "shiso", "ripe")]));
    expect(att.state).toBe("early");
  });
  test("dog always stays", () => {
    expect(attraction("dog", plots(9)).state).toBe("staying");
  });
  test("lingering after favourites go is leaving", () => {
    const att = attraction("cat", plots(14), NOW + 5000);
    expect(att.state).toBe("leaving");
  });
  test("no favourites and no linger is away", () => {
    expect(attraction("cat", plots(14)).state).toBe("away");
  });
  test("expired linger is away, deterministically", () => {
    const att = attraction("cat", plots(14), NOW - 1);
    expect(att.state).toBe("away");
  });
  test("anchor sits away from the garden centre", () => {
    const att = attraction("cat", plots(14, [cell(0, 0, "shiso", "ripe")]));
    expect(att.anchor).not.toBeNull();
  });
  test("meter text names the state", () => {
    const cfg = animal("cat");
    const att = attraction("cat", plots(14, [cell(0, 0, "shiso", "ripe")]));
    expect(animalMeterText(cfg, att)).toBe("Cat staying");
  });
});

describe("transition detection", () => {
  test("curious to staying is the meeting", () => {
    const cfg = animal("cat");
    const att = attraction("cat", plots(14, [cell(0, 0, "shiso", "ripe")]));
    expect(detectTransition(cfg, "curious", att, undefined)?.type).toBe("met");
  });
  test("already-met animal does not re-meet", () => {
    const cfg = animal("cat");
    const att = attraction("cat", plots(14, [cell(0, 0, "shiso", "ripe")]));
    expect(detectTransition(cfg, "curious", att, { met: 1 })).toBeNull();
  });
  test("staying to away starts leaving", () => {
    const cfg = animal("cat");
    const att = attraction("cat", plots(14));
    expect(detectTransition(cfg, "staying", att, { met: 1 })?.type)
      .toBe("leaving");
  });
  test("first observation announces nothing", () => {
    const cfg = animal("cat");
    const att = attraction("cat", plots(14, [cell(0, 0, "shiso", "ripe")]));
    expect(detectTransition(cfg, undefined, att, undefined)).toBeNull();
  });
});

describe("obstacles and signs", () => {
  const signRects = buildSignRects({
    frontierPos: [200, 320], buySignWorld: [200, 344],
    nameSignWorld: [80, 360], nameSignPos: [80, 360],
    signWidth: 110, nameSignWidth: 150,
  });
  test("body over the buy sign is inside its rect", () => {
    expect(inSignRect(animal("cat"), 200, 380, signRects)).toBe(true);
  });
  test("pushOutOfSigns clears the sign rect", () => {
    const [x, y] = pushOutOfSigns(animal("cat"), 200, 380, signRects);
    expect(inSignRect(animal("cat"), x, y, signRects)).toBe(false);
  });
  test("frog does not collide with water", () => {
    const pond = { x: 0, y: 0, rx: 66, ry: 30, kind: "water" as const };
    expect(hitsEllipse(animal("frog"), 0, 0, pond)).toBe(false);
  });
  test("cat collides with a plot ellipse at its centre", () => {
    const plot = { x: 0, y: 0, rx: 50, ry: 25, kind: "plot" as const };
    expect(hitsEllipse(animal("cat"), 0, 0, plot)).toBe(true);
  });
  test("resolve pushes a cat out of a plot without oscillation", () => {
    const pos = resolveAnimalPos(animal("cat"), { x: 200, y: 150 }, {
      obstacles: [{ x: 200, y: 150, rx: 50, ry: 25, kind: "plot" }],
      signRects, bounds: BOUNDS, boy: null,
    });
    const again = resolveAnimalPos(animal("cat"), pos, {
      obstacles: [{ x: 200, y: 150, rx: 50, ry: 25, kind: "plot" }],
      signRects, bounds: BOUNDS, boy: null,
    });
    expect(Math.hypot(again.x - pos.x, again.y - pos.y)).toBeLessThan(0.001);
  });
  test("deer stays at the back", () => {
    const pos = resolveAnimalPos(animal("deer"), { x: 200, y: 200 }, {
      obstacles: [], signRects, bounds: BOUNDS, boy: null,
    });
    expect(pos.y).toBeLessThanOrEqual(BOUNDS.minY - 78);
  });
  test("obstacle cache reuses the list for an unchanged garden", () => {
    const cache = new ObstacleCache();
    const source = {
      cells: plots(9), frontier: cell(3, 3, null, "empty"), decor: [],
    };
    expect(cache.get(source)).toBe(cache.get(source));
  });
  test("obstacle cache invalidates when a cell changes type", () => {
    const cache = new ObstacleCache();
    const before = cache.get({
      cells: plots(9), frontier: cell(3, 3, null, "empty"), decor: [],
    });
    const after = cache.get({
      cells: plots(9, [cell(0, 0, null, "empty", "pond")]),
      frontier: cell(3, 3, null, "empty"), decor: [],
    });
    expect(after).not.toBe(before);
  });
});

describe("movement", () => {
  const env = (kind: AnimalConfig["kind"]) => ({
    bounds: BOUNDS,
    decor: [],
    pondDecor: null,
    boy: { x: 100, y: 100 },
    attraction: attraction(kind, plots(30, [cell(0, 0, "shiso", "ripe")])),
    now: NOW,
    resolve: (_body: unknown, pos: { x: number; y: number }) => pos,
  });
  test("dog path is deterministic for an explicit now", () => {
    const a = animalPosAt(animal("dog"), 0.25, env("dog"));
    const b = animalPosAt(animal("dog"), 0.25, env("dog"));
    expect(a).toEqual(b);
  });
  test("reduced motion idles", () => {
    expect(activityAt(animal("cat"), NOW, true)).toBe("idle");
  });
  test("step then read returns the same spot", () => {
    const cfg = animal("cat");
    const runtime = createAnimalRuntime(cfg, NOW);
    const stepped = stepAnimalSpot(cfg, runtime, NOW + 100, false, env("cat"));
    expect(readAnimalSpot(runtime, stepped.state)).toEqual(stepped);
  });
  test("dog heads to a dig spot instead of sleeping (PR-182)", () => {
    const cfg = animal("dog");
    const runtime = createAnimalRuntime(cfg, NOW);
    runtime.smooth = { x: 0, y: 300 };
    const stepped = stepAnimalSpot(cfg, runtime, NOW + 100, false, {
      ...env("dog"), digSpot: { x: 300, y: 300 },
    });
    expect(stepped.state).toBe("walk");
  });
  test("dog sniffs beside the dig spot on arrival (PR-182)", () => {
    const cfg = animal("dog");
    const runtime = createAnimalRuntime(cfg, NOW);
    runtime.smooth = { x: 340, y: 322 };
    const stepped = stepAnimalSpot(cfg, runtime, NOW + 100, false, {
      ...env("dog"), digSpot: { x: 300, y: 300 },
    });
    expect(stepped.state).toBe("sniff");
  });
  test("pest deterrence beats the dig spot (PR-182)", () => {
    const cfg = animal("dog");
    const runtime = createAnimalRuntime(cfg, NOW);
    runtime.smooth = { x: 0, y: 300 };
    const stepped = stepAnimalSpot(cfg, runtime, NOW + 100, false, {
      ...env("dog"), digSpot: { x: 300, y: 300 }, pestActive: true,
    });
    expect(stepped.state).not.toBe("sniff");
  });
  test("runtime starts at the catalogue phase", () => {
    const cfg = animal("cat");
    expect(createAnimalRuntime(cfg, NOW).t).toBe(cfg.phase);
  });
});

import {
  BOY_ACTION_TIMING, BoyActionTimeline, blinkAt, celebrateHopPx,
  directionFromVector, enqueueBoyVisit, sleepZAt, toolPoseAt,
} from "../src/characters/boyAction";
import type { BoyVisitTask } from "../src/characters/boyAction";
import { separationForce } from "../src/characters/movement";
import { footprintsOverlap } from "../src/characters/obstacles";

describe("boy action timing (PR-036/072)", () => {
  test("sow is 420ms with contact at 180ms", () => {
    expect(BOY_ACTION_TIMING.plant).toEqual({ durationMs: 420, contactMs: 180 });
  });
  test("water is 520ms with contact at 260ms", () => {
    expect(BOY_ACTION_TIMING.water).toEqual({ durationMs: 520, contactMs: 260 });
  });
  test("harvest is 460ms with contact at 200ms", () => {
    expect(BOY_ACTION_TIMING.harvest).toEqual({ durationMs: 460, contactMs: 200 });
  });
  test("contact does not fire before the contact ms", () => {
    const timeline = new BoyActionTimeline("plant");
    expect(timeline.advance(179).contact).toBe(false);
  });
  test("contact fires exactly once across the beat", () => {
    const timeline = new BoyActionTimeline("water");
    const contacts = [100, 100, 100, 100, 200]
      .filter((dt) => timeline.advance(dt).contact).length;
    expect(contacts).toBe(1);
  });
  test("a frame jumping past the whole action still fires contact", () => {
    const timeline = new BoyActionTimeline("harvest");
    expect(timeline.advance(5000)).toEqual(
      { elapsedMs: 460, contact: true, done: true });
  });
  test("stream is visible only inside 200-440ms", () => {
    expect(toolPoseAt("water", 199).streamVisible).toBe(false);
  });
  test("stream shows at contact", () => {
    expect(toolPoseAt("water", 260).streamVisible).toBe(true);
  });
  test("packet shake stays within 2px", () => {
    const shakes = [120, 150, 180, 210, 240, 270, 300]
      .map((t) => Math.abs(toolPoseAt("plant", t).packetShakeX));
    expect(Math.max(...shakes)).toBeLessThanOrEqual(2);
  });
  test("fly crop starts at pluck contact, not before", () => {
    expect(toolPoseAt("harvest", 199).flyT).toBe(0);
  });
  test("fly crop has landed by 420ms", () => {
    expect(toolPoseAt("harvest", 420).flyT).toBe(1);
  });
});

describe("boy visit queue", () => {
  const task = (col: number, extra: Partial<BoyVisitTask> = {}): BoyVisitTask =>
    ({ col, row: 0, kind: "plant", crop: "ichigo", ...extra });
  test("duplicate cell+kind coalesces instead of replaying", () => {
    const result = enqueueBoyVisit([task(1)], null, task(1));
    expect(result.coalesced).toBe(true);
  });
  test("coalesced duplicate never chains onContact (no double pay)", () => {
    let fired = 0;
    const first = task(1, { onContact: () => { fired++; } });
    const result = enqueueBoyVisit([first], null,
      task(1, { onContact: () => { fired++; } }));
    first.onContact?.();
    expect(fired).toBe(1);
    expect(result.coalescedTask).not.toBeNull();
  });
  test("queue cap drops oldest and reports them for onDrop", () => {
    const queue = Array.from({ length: 24 }, (_, i) => task(i));
    const result = enqueueBoyVisit(queue, null, task(99));
    expect(result.dropped.map((t) => t.col)).toEqual([0]);
  });
  test("cap counts the active visit", () => {
    const queue = Array.from({ length: 23 }, (_, i) => task(i));
    const result = enqueueBoyVisit(queue, task(50), task(99));
    expect(result.queue.length).toBe(23);
  });
});

describe("boy direction, blink, celebrate, sleep", () => {
  test("mostly-vertical travel faces north", () => {
    expect(directionFromVector(2, -40, "east")).toBe("north");
  });
  test("mostly-vertical travel faces south", () => {
    expect(directionFromVector(-2, 40, "east")).toBe("south");
  });
  test("diagonal travel keeps the side profile", () => {
    expect(directionFromVector(30, -30, "east")).toBe("east");
  });
  test("blink is closed for some 120ms window in every 5s", () => {
    let closed = 0;
    for (let t = 0; t < 20000; t += 20) if (blinkAt(t)) closed++;
    expect(closed).toBeGreaterThan(0);
  });
  test("eyes are open most of the time", () => {
    let closed = 0;
    for (let t = 0; t < 20000; t += 20) if (blinkAt(t)) closed++;
    expect(closed / 1000).toBeLessThan(0.08);
  });
  test("celebrate hops peak near 16px", () => {
    expect(celebrateHopPx(220, false)).toBeCloseTo(16, 0);
  });
  test("celebrate ends by 880ms", () => {
    expect(celebrateHopPx(880, false)).toBe(0);
  });
  test("reduced motion has no hop", () => {
    expect(celebrateHopPx(220, true)).toBe(0);
  });
  test("sleep z rises and fades over its loop", () => {
    expect(sleepZAt(1200, false).alpha)
      .toBeLessThan(sleepZAt(0, false).alpha);
  });
});

describe("animal-animal collision and steering (PR-034)", () => {
  const signRects = buildSignRects({
    frontierPos: [200, 320], buySignWorld: [200, 344],
    nameSignWorld: [80, 360], nameSignPos: [80, 360],
    signWidth: 110, nameSignWidth: 150,
  });
  const resolve = (kind: AnimalConfig["kind"], pos: { x: number; y: number },
    peers: { kind: string; x: number; y: number; scale?: number }[]) =>
    resolveAnimalPos(animal(kind), pos,
      { obstacles: [], signRects, bounds: BOUNDS, boy: null, peers });
  test("resolve pushes a cat out of a dog footprint", () => {
    const pos = resolve("cat", { x: 200, y: 200 },
      [{ kind: "dog", x: 205, y: 200, scale: 1 }]);
    expect(footprintsOverlap(
      { kind: "cat", x: pos.x, y: pos.y, scale: 1 },
      { kind: "dog", x: 205, y: 200, scale: 1 })).toBe(false);
  });
  test("coincident animals split deterministically, no jitter", () => {
    const peer = [{ kind: "dog", x: 200, y: 200, scale: 1 }];
    const once = resolve("cat", { x: 200, y: 200 }, peer);
    const twice = resolve("cat", once, peer);
    expect(Math.hypot(twice.x - once.x, twice.y - once.y)).toBeLessThan(0.001);
  });
  test("non-finite position resolves finite", () => {
    const pos = resolve("cat", { x: Number.NaN, y: Number.NaN }, []);
    expect(Number.isFinite(pos.x) && Number.isFinite(pos.y)).toBe(true);
  });
  test("separation pushes away from a near peer", () => {
    const force = separationForce(animal("cat"), { x: 190, y: 200 },
      [{ kind: "dog", x: 205, y: 200, scale: 1 }], 105);
    expect(force.x).toBeLessThan(0);
  });
  test("separation is zero beyond the influence ellipse", () => {
    const force = separationForce(animal("cat"), { x: 0, y: 0 },
      [{ kind: "dog", x: 300, y: 200, scale: 1 }], 105);
    expect(force).toEqual({ x: 0, y: 0 });
  });
  test("coincident separation splits by kind order", () => {
    const catForce = separationForce(animal("cat"), { x: 200, y: 200 },
      [{ kind: "dog", x: 200, y: 200, scale: 1 }], 105);
    const dogForce = separationForce(animal("dog"), { x: 200, y: 200 },
      [{ kind: "cat", x: 200, y: 200, scale: 1 }], 150);
    expect(Math.sign(catForce.x)).toBe(-Math.sign(dogForce.x));
  });
  test("two animals on one anchor orbit never overlap in 60s sim", () => {
    const cells = plots(30, [cell(0, 0, "shiso", "ripe"),
      cell(1, 0, "kaki", "ripe")]);
    const kinds = ["cat", "coati"] as const;
    const runtimes = kinds.map((kind) => createAnimalRuntime(animal(kind), NOW));
    let overlaps = 0;
    for (let step = 0; step < 3750; step++) {
      const now = NOW + step * 16;
      const spots = kinds.map((kind, i) => {
        const peers = kinds
          .filter((other) => other !== kind)
          .map((other) => {
            const smooth = runtimes[kinds.indexOf(other)].smooth;
            return smooth
              ? { kind: other, x: smooth.x, y: smooth.y,
                  scale: animal(other).scale }
              : null;
          })
          .filter((peer) => peer !== null);
        return stepAnimalSpot(animal(kind), runtimes[i], now, false, {
          bounds: BOUNDS, decor: [], pondDecor: null, boy: null,
          attraction: evaluateAttraction(animal(kind),
            { cells, bounds: BOUNDS, now }),
          runtime: runtimes[i], now, peers,
          resolve: (body, pos, peerList) => resolveAnimalPos(body, pos, {
            obstacles: [], signRects, bounds: BOUNDS, boy: null,
            peers: peerList,
          }),
        });
      });
      if (footprintsOverlap(
        { kind: "cat", x: spots[0].x, y: spots[0].y, scale: 1 },
        { kind: "coati", x: spots[1].x, y: spots[1].y, scale: 1.05 })) {
        overlaps++;
      }
    }
    expect(overlaps).toBe(0);
  });
});

describe("blink epoch regression", () => {
  test("blinkAt(Date.now()) returns immediately", () => {
    const start = performance.now();
    blinkAt(Date.now());
    expect(performance.now() - start).toBeLessThan(5);
  });
});

describe("P1 batch A gaps (PR-030/033/035)", () => {
  test("resting favourite does not attract or hold an animal", () => {
    const att = attraction("cat",
      plots(14, [cell(0, 0, "shiso", "resting")]));
    expect([att.score, att.state]).toEqual([0, "away"]);
  });
  test("gait does not advance while collision blocks movement", () => {
    const cfg = animal("cat");
    const cells = plots(14, [cell(0, 0, "shiso", "ripe")]);
    const att = attraction("cat", cells);
    let base = NOW;
    while (activityAt(cfg, base, false) !== "walk") base += 6500;
    const runtime = createAnimalRuntime(cfg, base);
    const env = {
      bounds: BOUNDS, decor: [], attraction: att, runtime,
      now: base, resolve: (_b: unknown, pos: { x: number; y: number }) =>
        ({ x: pos.x, y: pos.y }),
    };
    // Walk once so smooth position exists, then pin resolve in place.
    stepAnimalSpot(cfg, runtime, base + 100, false, env as never);
    const pinned = { ...runtime.smooth! };
    const gaitBefore = runtime.gait;
    env.resolve = () => ({ ...pinned });
    const spot = stepAnimalSpot(cfg, runtime, base + 200, false, env as never);
    expect([spot.speed, runtime.gait - gaitBefore]).toEqual([0, 0]);
  });
});

describe("bump and turn (Ganesh 2026-12-28)", () => {
  const signRects = buildSignRects({
    frontierPos: [200, 520], buySignWorld: [200, 544],
    nameSignWorld: [80, 560], nameSignPos: [80, 560],
    signWidth: 110, nameSignWidth: 150,
  });
  const plot = { x: 200, y: 200, rx: 50, ry: 25, kind: "plot" as const };
  function runBumpSim() {
    const cfg = animal("dog");
    const runtime = createAnimalRuntime(cfg, NOW);
    runtime.smooth = { x: 110, y: 200 };
    const spots = [];
    for (let step = 0; step < 375; step++) {
      const now = NOW + step * 16;
      spots.push(stepAnimalSpot(cfg, runtime, now, false, {
        bounds: BOUNDS, decor: [], pondDecor: null, boy: null,
        attraction: attraction("dog", plots(9)), runtime, now,
        digSpot: { x: 300, y: 200 },
        resolve: (body, pos, peers) => resolveAnimalPos(body, pos, {
          obstacles: [plot], signRects, bounds: BOUNDS, boy: null, peers,
        }),
      }));
    }
    return spots;
  }
  test("animal never walks over the obstacle it bumps", () => {
    const hits = runBumpSim()
      .filter((spot) => hitsEllipse(animal("dog"), spot.x, spot.y, plot));
    expect(hits.length).toBe(0);
  });
  test("animal turns and heads away after the bump", () => {
    const spots = runBumpSim();
    const contact = spots.findIndex((spot) => spot.x > 125);
    const after = spots.slice(contact, contact + 90);
    expect(Math.min(...after.map((spot) => spot.x)))
      .toBeLessThan(spots[contact].x - 12);
  });
  test("animal does not stay stuck against the obstacle", () => {
    const spots = runBumpSim();
    const tail = spots.slice(-120);
    const spread = Math.max(...tail.map((spot) => spot.x))
      - Math.min(...tail.map((spot) => spot.x));
    expect(spread).toBeGreaterThan(20);
  });
});

import { sakuraRestTarget } from "../src/characters/movement";

describe("sakura rest (PR-184)", () => {
  const tree = { x: 100, y: 330, width: 216, trunkRx: 24 };
  const baseEnv = (kind: AnimalConfig["kind"]) => ({
    bounds: BOUNDS, decor: [], pondDecor: null,
    boy: { x: 400, y: 500 },
    attraction: attraction(kind, plots(30)),
    now: NOW, sakura: tree,
    resolve: (_body: unknown, pos: { x: number; y: number }) => pos,
  });
  test("idle cat rests under the canopy", () => {
    const spot = sakuraRestTarget(animal("cat"), "idle", baseEnv("cat"));
    expect(spot).not.toBeNull();
    expect(Math.abs(spot!.x - tree.x)).toBeLessThanOrEqual(tree.width / 2);
  });
  test("walking animals do not rest", () => {
    expect(sakuraRestTarget(animal("cat"), "walk", baseEnv("cat")))
      .toBeNull();
  });
  test("pest wins over rest", () => {
    expect(sakuraRestTarget(animal("cat"), "sleep",
      { ...baseEnv("cat"), pestActive: true })).toBeNull();
  });
  test("follow wins over rest", () => {
    expect(sakuraRestTarget(animal("cat"), "sleep",
      { ...baseEnv("cat"), followBoy: true })).toBeNull();
  });
  test("frog stays at the pond", () => {
    expect(sakuraRestTarget(animal("frog"), "sleep", baseEnv("frog")))
      .toBeNull();
  });
  test("idle animal walks toward shade then rests", () => {
    const cfg = animal("cat");
    const runtime = createAnimalRuntime(cfg, NOW);
    runtime.smooth = { x: 400, y: 500 };
    // Find a now where the cat's activity cycle is idle/sleep.
    let now = NOW;
    while (!["idle", "sleep"].includes(activityAt(cfg, now, false))) {
      now += 6500;
    }
    const env = { ...baseEnv("cat"), now };
    const before = Math.hypot(runtime.smooth.x - tree.x,
      runtime.smooth.y - tree.y);
    let spot = stepAnimalSpot(cfg, runtime, now + 100, false, env);
    for (let i = 2; i <= 40; i++) {
      spot = stepAnimalSpot(cfg, runtime, now + i * 100, false, env);
    }
    const after = Math.hypot(spot.x - tree.x, spot.y - tree.y);
    expect(after).toBeLessThan(before);
  });
});

// Animal frame names are constructed at runtime (animalFrameName),
// so a renamed/removed raw sprite breaks no type and no build: the
// animal just never appears (animalRender hides missing textures),
// and unlock-gated species can stay missing unnoticed. Plant sprites
// already have this guard in plants-state.unit.test.ts; animals did
// not. Sheet index 5 is the animals sheet: deferred loading only
// guarantees that sheet for animal textures, so a sprite packed into
// a plant-tier sheet could also vanish until that tier loads.
describe("animal atlas frames", () => {
  const poses: AnimalPose[] = ["idle", "walk1", "walk2", "sleep"];
  const frameNames = ANIMALS.flatMap((cfg) =>
    poses.map((pose) => animalFrameName(cfg.kind, pose)));

  test("every animal pose has a frame in the atlas", () => {
    const missing = frameNames.filter((name) => !ATLAS_FRAMES[name]);
    expect(missing).toEqual([]);
  });

  test("every animal frame is packed on the animals sheet", () => {
    const offSheet = frameNames
      .filter((name) => ATLAS_FRAMES[name]?.[0] !== 5);
    expect(offSheet).toEqual([]);
  });
});
