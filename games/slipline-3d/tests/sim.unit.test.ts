import { describe, expect, test } from "bun:test";
import { createGame, stepGame, autoDrive, setSteer, setBrake, setNitro, pickTurn, routeGuidance, stageChase, MAP } from "../src/core/sim";
import { isoScreenVector, turnGuidance, mirrorFraming, pickMirrorCop, isoAhead } from "../src/core/guidance";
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
  test("iso projection: NE right, NW up, SE down, SW left", () => {
    const ne = isoScreenVector(Math.PI / 4);
    expect(ne.x).toBeGreaterThan(0.99); expect(Math.abs(ne.y)).toBeLessThan(0.01);
    const nw = isoScreenVector(3 * Math.PI / 4);
    expect(Math.abs(nw.x)).toBeLessThan(0.01); expect(nw.y).toBeLessThan(-0.5);
    const se = isoScreenVector(-Math.PI / 4);
    expect(Math.abs(se.x)).toBeLessThan(0.01); expect(se.y).toBeGreaterThan(0.5);
    const sw = isoScreenVector(-3 * Math.PI / 4);
    expect(sw.x).toBeLessThan(-0.99); expect(Math.abs(sw.y)).toBeLessThan(0.01);
  });
  test("iso projection: east is down-right, north is up-right, south down-left", () => {
    const e = isoScreenVector(0);
    expect(e.x).toBeGreaterThan(0); expect(e.y).toBeGreaterThan(0);
    const n = isoScreenVector(Math.PI / 2);
    expect(n.x).toBeGreaterThan(0); expect(n.y).toBeLessThan(0);
    const s = isoScreenVector(-Math.PI / 2);
    expect(s.x).toBeLessThan(0); expect(s.y).toBeGreaterThan(0);
  });
  test("turn arrow is screen direction, hold side is steer sign", () => {
    // Heading south in iso: straight ahead is screen DOWN (deg ~116),
    // not up. This was the r31 contradiction (⬆ TURN, car going down).
    const south = turnGuidance(-Math.PI / 2, -Math.PI / 2, "iso");
    expect(south.hold).toBeNull();
    expect(south.deg).toBeGreaterThan(90); expect(south.deg).toBeLessThan(151);
    // Heading east, target north: hold LEFT half, arrow points up-right.
    const left = turnGuidance(0, Math.PI / 2, "iso");
    expect(left.hold).toBe("left");
    expect(left.deg).toBeLessThan(0); expect(left.deg).toBeGreaterThan(-90);
    // Heading east, target south: hold RIGHT half, arrow down-left.
    const right = turnGuidance(0, -Math.PI / 2, "iso");
    expect(right.hold).toBe("right");
    expect(right.deg).toBeGreaterThan(90);
    // Target directly behind: no arbitrary U-turn hold, guide straight.
    const behind = turnGuidance(0, Math.PI, "iso");
    expect(behind.hold).toBeNull();
    expect(behind.deg).toBeGreaterThan(0); // heading east = down-right
    // Chase cam keeps relative arrows: left turn bends screen-left.
    const chase = turnGuidance(0, Math.PI / 2, "chase");
    expect(chase.hold).toBe("left"); expect(chase.deg).toBeLessThan(-90);
  });
  test("iso ahead keeps hero inside portrait frame for all headings", () => {
    const viewH = 154, aspect = 390 / 844;
    for (let deg = 0; deg < 360; deg += 15) {
      const heading = deg * Math.PI / 180;
      const ahead = isoAhead(heading, 34, viewH, aspect);
      const v = isoScreenVector(heading);
      expect(Math.abs(ahead * v.x) / (viewH * aspect)).toBeLessThanOrEqual(0.241);
      expect(Math.abs(ahead * v.y) / viewH).toBeLessThanOrEqual(0.201);
      expect(ahead).toBeGreaterThan(8);
    }
  });
  test("mirror framing: cop readable and unclipped at 20/50/94m", () => {
    for (const d of [20, 50, 94]) {
      const f = mirrorFraming(d);
      expect(f.estHeightPx).toBeGreaterThan(64); // reviewer r33: >=64px tall
      expect(f.estHeightPx).toBeLessThan(84); // not clipped (108px inset)
      expect(f.estWidthPx).toBeGreaterThan(58);
      expect(f.estWidthPx).toBeLessThan(110); // not clipped (198px inset)
      expect(f.scale).toBeGreaterThanOrEqual(1.6);
      expect(f.scale).toBeLessThanOrEqual(3.05);
    }
    // Telephoto tightens with distance instead of the cop shrinking.
    expect(mirrorFraming(94).fovDeg).toBeLessThan(mirrorFraming(50).fovDeg);
    expect(mirrorFraming(50).fovDeg).toBeLessThan(mirrorFraming(20).fovDeg);
    expect(Math.abs(mirrorFraming(94).estHeightPx - mirrorFraming(20).estHeightPx)).toBeLessThan(14);
  });
  test("mirror aims at most-behind cop, not nearest ahead", () => {
    const player = { x: 0, y: 0, heading: 0 }; // heading east
    const pick = pickMirrorCop(player, [{ x: 15, y: 0 }, { x: -60, y: 4 }]);
    expect(pick.index).toBe(1);
    expect(pick.behind).toBeGreaterThan(55);
    expect(Math.round(pick.dist)).toBe(60);
  });
  test("stageChase places cop at exact distance behind", () => {
    for (const d of [20, 50, 94]) {
      const g = createGame(0, seeded(9));
      stageChase(g, d);
      const cop = g.police[0]!;
      expect(Math.hypot(g.player.x - cop.x, g.player.y - cop.y)).toBeCloseTo(d, 5);
      const behind = -((cop.x - g.player.x) * Math.cos(g.player.heading)
        + (cop.y - g.player.y) * Math.sin(g.player.heading));
      expect(behind).toBeCloseTo(d, 5);
      expect(g.phase).toBe("playing"); expect(g.spotted).toBe(true);
    }
    const clear = createGame(0, seeded(9));
    stageChase(clear, null);
    expect(clear.spotted).toBe(false);
    expect(Math.min(...clear.police.map((c) =>
      Math.hypot(clear.player.x - c.x, clear.player.y - c.y)))).toBeGreaterThan(230);
  });
  test("pickTurn returns a road", () => {
    const g = createGame(0, seeded(5));
    expect(pickTurn(g.player.to, g.player.heading, g.player.from, "left", 0)).not.toBeNull();
  });
});
