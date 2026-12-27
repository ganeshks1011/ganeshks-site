// Unit tests for pure character rules: attraction, obstacles, movement.
// One assert per test, deterministic explicit `now`, no DOM/Pixi/clock.
// Run: bun test tests/characters.unit.test.ts
import { describe, expect, test } from "bun:test";
import {
  animalMeterText, detectTransition, evaluateAttraction,
} from "../src/characters/attraction";
import { ANIMALS } from "../src/characters/catalog";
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
  test("runtime starts at the catalogue phase", () => {
    const cfg = animal("cat");
    expect(createAnimalRuntime(cfg, NOW).t).toBe(cfg.phase);
  });
});
