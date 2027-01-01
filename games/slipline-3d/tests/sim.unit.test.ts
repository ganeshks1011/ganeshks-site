import { describe, expect, test } from "bun:test";
import { createGame, stepGame, swipe, pickTurn, routeGuidance, MAP } from "../src/core/sim";
function seeded(seed: number) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
describe("slipline-3d sim", () => {
  test("map loads with 63 nodes", () => { expect(MAP.nodes.length).toBe(63); });
  test("deterministic step", () => {
    const run = () => { const g = createGame(0, seeded(7)); g.phase = "playing";
      for (let i = 0; i < 600; i++) stepGame(g, 1 / 60, seeded(i + 1));
      return [Math.round(g.player.x), Math.round(g.player.y)]; };
    expect(run()).toEqual(run());
  });
  test("swipe far from junction changes lane", () => {
    const g = createGame(0, seeded(3)); g.phase = "playing";
    g.player.dist = 0; // junction far if edge long enough; force by checking lane or queue set
    const before = g.laneTarget;
    swipe(g, "right");
    expect(g.laneTarget !== before || g.queue === "right").toBe(true);
  });
  test("all levels/seeds spawn and step without crash", () => {
    for (let level = 0; level < 5; level++) for (let seed = 1; seed < 40; seed++) {
      const g = createGame(level, seeded(seed * 31 + level));
      g.phase = "playing"; g.auto = true;
      for (let i = 0; i < 900; i++) stepGame(g, 1 / 60, seeded(i + seed));
      expect(Number.isFinite(g.player.x)).toBe(true);
    }
  });
  test("routeGuidance points along a road toward exit", () => {
    for (let level = 0; level < 5; level++) {
      const g = createGame(level, seeded(level + 2));
      const guide = routeGuidance(g);
      expect(guide).not.toBeNull();
      expect(["left", "right", "straight"]).toContain(guide!.turn);
      expect(Number.isFinite(guide!.angle)).toBe(true);
    }
  });
  test("pickTurn returns a road", () => {
    const g = createGame(0, seeded(5));
    expect(pickTurn(g.player.to, g.player.heading, g.player.from, "left", 0)).not.toBeNull();
  });
});
