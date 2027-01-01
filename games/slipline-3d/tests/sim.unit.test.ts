import { describe, expect, test } from "bun:test";
import { createGame, stepGame, autoDrive, setSteer, setBrake, setNitro, pickTurn, routeGuidance, MAP } from "../src/core/sim";
function seeded(seed: number) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
describe("slipline-3d sim", () => {
  test("map loads with 63 nodes", () => { expect(MAP.nodes.length).toBe(63); });
  test("deterministic step", () => {
    const run = () => { const g = createGame(0, seeded(7)); g.phase = "playing";
      for (let i = 0; i < 600; i++) stepGame(g, 1 / 60, seeded(i + 1));
      return [Math.round(g.player.x), Math.round(g.player.y)]; };
    expect(run()).toEqual(run());
  });
  test("hold left steers left continuously, release straightens", () => {
    const g = createGame(0, seeded(3)); g.phase = "playing";
    g.player.speed = 30;
    const h0 = g.player.heading;
    setSteer(g, 1);
    for (let i = 0; i < 60; i++) stepGame(g, 1 / 60, seeded(i + 1));
    expect(g.player.heading - h0).toBeGreaterThan(0.5);
    setSteer(g, 0);
    for (let i = 0; i < 60; i++) stepGame(g, 1 / 60, seeded(i + 1));
    expect(Math.abs(g.steerAngle)).toBeLessThan(0.05);
  });
  test("hold right steers right; brake slows; nitro speeds and drains", () => {
    const g = createGame(0, seeded(4)); g.phase = "playing";
    g.player.speed = 30;
    const h0 = g.player.heading;
    setSteer(g, -1);
    for (let i = 0; i < 60; i++) stepGame(g, 1 / 60, seeded(i + 1));
    expect(g.player.heading - h0).toBeLessThan(-0.5);
    setSteer(g, 0); setBrake(g, true);
    for (let i = 0; i < 120; i++) stepGame(g, 1 / 60, seeded(i + 1));
    expect(g.player.speed).toBeLessThan(12);
    setBrake(g, false); setNitro(g, true);
    const nitro0 = g.nitro;
    for (let i = 0; i < 180; i++) stepGame(g, 1 / 60, seeded(i + 1));
    expect(g.nitro).toBeLessThan(nitro0);
  });
  test("all levels/seeds spawn and step without crash", () => {
    for (let level = 0; level < 5; level++) for (let seed = 1; seed < 18; seed++) {
      const g = createGame(level, seeded(seed * 31 + level));
      g.phase = "playing"; g.auto = true;
      for (let i = 0; i < 700; i++) { autoDrive(g); stepGame(g, 1 / 60, seeded(i + seed)); }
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
