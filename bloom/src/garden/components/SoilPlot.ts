import { cellCentre, cellPoly, gridPoint } from "../../geometry";
import { seeded } from "../../core/format";
import type { Cell, CellType } from "../../types";
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";

// Soil palette moved toward #B28B62, saturation down ~13%
// (b20270101-5 edge-break): tilled earth that meets the grass
// softly instead of a saturated brown board with a hard rim.
export const BIOME_SOIL = [0xa07754,0xa07754,0xa37c54,0x9c7a54,0x9b7653,0xa47e52,0xa07851,0x99774f,0x94754e];
/** Which diamond edges face open grass (no neighbouring plot). */
export interface OpenEdges { ne: boolean; se: boolean; sw: boolean; nw: boolean }
export interface SoilPlotProps {
  cell: Cell; type: CellType; selected: boolean;
  fresh: boolean;
  emptyMarkerSprite?: string;
  /** Defaults to all-open (gallery single plots). */
  openEdges?: OpenEdges;
}
export interface SoilPlotView {
  view: InstanceType<typeof PIXI.Container>;
  destroy(): void;
}
/** One plot diamond: base, soil sprite, furrows/clods, empty mound. */
function buildSoilPlotView(props: SoilPlotProps, makeSprite: SpriteMaker) {
  const { cell, type: ct } = props;
  const view = new PIXI.Container();
  view.label = `soil-${cell.col}-${cell.row}`;
  const g = new PIXI.Graphics();
  const ov = new PIXI.Graphics();
  const pts = cellPoly(cell.col, cell.row), flat = pts.flat();
  const c = cellCentre(cell);
  g.poly(flat).fill(ct === "pond" ? 0x276c7b : ct === "paddy" ? 0x3d8ab5 :
    props.fresh ? 0xc09a72 : (BIOME_SOIL[Math.min(cell.row, BIOME_SOIL.length - 1)] || 0xa07754));
  if (ct === "irrigation") {
    ov.poly([c[0]-36,c[1]-6,c[0]+36,c[1]-6,c[0]+48,c[1],c[0]+36,c[1]+6,c[0]-36,c[1]+6,c[0]-48,c[1]])
      .fill({ color: 0x3d8ab5, alpha: .92 });
    ov.poly([c[0]-30,c[1]-2.5,c[0]+30,c[1]-2.5,c[0]+40,c[1],c[0]+30,c[1]+2.5,c[0]-30,c[1]+2.5,c[0]-40,c[1]])
      .fill({ color: 0x9fd4ee, alpha: .9 });
  }
  if (ct === "paddy") {
    for (let i = 1; i < 4; i++) {
      const v = i / 4;
      const a = gridPoint(cell.col, cell.row + v), b = gridPoint(cell.col + 1, cell.row + v);
      ov.moveTo(a[0] + 10, a[1]).lineTo(b[0] - 10, b[1])
        .stroke({ width: 3, color: 0x9fd4ee, alpha: .4 });
    }
    ov.poly(flat).stroke({ width: 5, color: 0xb27552, alpha: .9 });
  }
  // checker tint so neighbouring plots read as separate diamonds, not one deck
  g.poly(flat).fill({ color: (cell.col + cell.row) % 2 ? 0xf6e5bd : 0x39251f, alpha: .07 });
  view.addChild(g);
  if (ct === "soil" || ct === "irrigation") {
    const variant = ["soil_a", "soil_b", "soil_c", "soil_d"]
      [Math.floor(seeded(cell.col * 7 + cell.row * 13) * 4) % 4];
    const sp = makeSprite(variant, 97);
    sp.anchor.set(.5, .5);
    sp.position.set(c[0], c[1]);
    if (props.fresh) sp.tint = 0xffd9a8;
    view.addChild(sp);
    // Cream + grass wash over the soil sprite: sprite tint can only
    // darken, so these lift the baked-in browns toward #B28B62 and
    // pull a little field green into the bed, softening the
    // sprite's own dark outline so plots stop reading as a board.
    ov.poly(flat).fill({ color: 0xf6e5bd, alpha: ct === "soil" ? .12 : .07 });
    if (ct === "soil") ov.poly(flat).fill({ color: 0x749a52, alpha: .10 });
    // tilled furrows + clods over the sprite: soil texture at any zoom
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      const ax = pts[0][0] + (pts[3][0] - pts[0][0]) * t, ay = pts[0][1] + (pts[3][1] - pts[0][1]) * t;
      const bx = pts[1][0] + (pts[2][0] - pts[1][0]) * t, by = pts[1][1] + (pts[2][1] - pts[1][1]) * t;
      const ix = (bx - ax) * .07, iy = (by - ay) * .07;
      ov.moveTo(ax + ix, ay + iy).lineTo(bx - ix, by - iy)
        .stroke({ width: 2.4, color: 0x573a26, alpha: .08 });
      ov.moveTo(ax + ix, ay + iy + 2.4).lineTo(bx - ix, by - iy + 2.4)
        .stroke({ width: 1.8, color: 0xc79a63, alpha: .10 });
    }
    for (let i = 0; i < 14; i++) {
      const a = seeded(cell.col * 41 + cell.row * 7 + i * 3);
      const b = seeded(cell.col * 7 + cell.row * 43 + i * 5);
      const dx = (a - .5) * 72, dy = (b - .5) * 30;
      if (Math.abs(dx) / 46 + Math.abs(dy) / 23 > 0.92) continue;
      ov.ellipse(c[0] + dx, c[1] + dy, 2.6 + seeded(i + cell.col) * 2.4, 1.5)
        .fill({ color: i % 3 ? 0x6e482e : 0xba926b, alpha: .35 });
    }
  }
  // Perimeter round 2 (b20270101-6, reviewer specs): the clean
  // diamond silhouette is broken by seeded edge jitter (soil spill
  // out 4-7px, grass bites in), big tufts straddling the rim,
  // legible stone clusters, a 14px grass feather fading .35 -> 0,
  // perimeter line down to .12 following the jitter, internal grid
  // .06 per side (~.12 shared). Visual only: hit geometry, cell
  // geometry and camera are untouched, jitter is seeded so every
  // screenshot of the same garden is identical.
  const open = props.openEdges ?? { ne: true, se: true, sw: true, nw: true };
  const edges: [boolean, number, number][] = [
    [open.ne, 0, 1], [open.se, 1, 2], [open.sw, 2, 3], [open.nw, 3, 0]];
  const soilColour = props.fresh ? 0xc09a72
    : (BIOME_SOIL[Math.min(cell.row, BIOME_SOIL.length - 1)] || 0xa07754);
  if (ct === "soil" || ct === "irrigation") {
    for (const [isOpen, ai, bi] of edges) {
      const a = pts[ai], b = pts[bi];
      if (!isOpen) {
        ov.moveTo(a[0], a[1]).lineTo(b[0], b[1])
          .stroke({ width: 1.6, color: 0x573a26, alpha: .06 });
        continue;
      }
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      // Outward normal points away from the diamond centre.
      let nx = -uy, ny = ux;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if ((mx + nx - c[0]) ** 2 + (my + ny - c[1]) ** 2
        < (mx - c[0]) ** 2 + (my - c[1]) ** 2) { nx = -nx; ny = -ny; }
      const seedBase = cell.col * 131 + cell.row * 57 + ai * 17;
      // Grass feather: 14px band centred on the edge, layered
      // strokes approximating a .35 -> 0 falloff.
      for (const [w, alpha] of [[14, .13], [9, .12], [5, .10]] as const)
        ov.moveTo(a[0], a[1]).lineTo(b[0], b[1])
          .stroke({ width: w, color: 0x7f9040, alpha });
      // Jittered edge line: 5 seeded vertices, corners kept near
      // the diamond so neighbouring plots still meet, interior
      // vertices spill soil out 4-7px or bite grass in up to 4px.
      const rim: [number, number][] = [];
      const offsets: number[] = [];
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const r = seeded(seedBase + 40 + i * 3);
        const off = (i === 0 || i === 4) ? r * 2 - .5
          : r < .38 ? -(4 + r / .38 * 3) : 4 + (r - .38) * 4.8;
        offsets.push(off);
        rim.push([a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]);
      }
      // Soil spill between the straight edge and the jittered rim.
      const spill = [...rim, b, a].flat();
      ov.poly(spill).fill(soilColour);
      ov.poly(spill).fill({ color: 0xf6e5bd, alpha: .12 });
      ov.poly(spill).fill({ color: 0x749a52, alpha: .10 });
      // Grass bites where the rim cuts inside the diamond.
      for (let i = 1; i < 4; i++) {
        if (offsets[i] >= 0) continue;
        const [bx, by] = rim[i];
        ov.ellipse(bx + nx * 2, by + ny * 2, 9, 5)
          .fill({ color: 0x8b9a44, alpha: .92 });
        ov.ellipse(bx + nx * 4, by + ny * 4, 5, 3)
          .fill({ color: 0x96a44a, alpha: .8 });
      }
      // Perimeter line follows the jitter, alpha .12.
      ov.moveTo(rim[0][0], rim[0][1]);
      for (let i = 1; i <= 4; i++) ov.lineTo(rim[i][0], rim[i][1]);
      ov.stroke({ width: 1, color: 0x7a5c3e, alpha: .12 });
      // One pale stone cluster per edge: 3 stones 6-10px across,
      // alpha .95, straddling the rim so they read at game size.
      const stoneT = .22 + seeded(seedBase + 61) * .56;
      const stoneOut = seeded(seedBase + 62) * 4 - 1;
      const scx = a[0] + dx * stoneT + nx * stoneOut;
      const scy = a[1] + dy * stoneT + ny * stoneOut;
      const stoneCols = [0xcfc4a8, 0xbfb294, 0xdcd2b8];
      for (let i = 0; i < 3; i++) {
        const along = (i - 1) * (4.5 + seeded(seedBase + 63 + i) * 2);
        const sx = scx + ux * along + nx * (seeded(seedBase + 66 + i) * 3 - 1.5);
        const sy = scy + uy * along + ny * (seeded(seedBase + 66 + i) * 3 - 1.5);
        const rx = 3.2 + seeded(seedBase + 69 + i) * 1.6;
        ov.ellipse(sx, sy + 1.2, rx, rx * .6)
          .fill({ color: 0x4a3423, alpha: .18 });
        ov.ellipse(sx, sy, rx, rx * .62)
          .fill({ color: stoneCols[i % 3], alpha: .95 });
      }
      // Grass tufts straddling the rim, 18-24px wide, 12-16px
      // tall, spaced ~36-48px along the perimeter (1-2 per edge,
      // seeded, jittered): blades lean in over the soil and out
      // over the field so the boundary reads grown-over.
      const tuftCount = seeded(seedBase + 80) < .5 ? 1 : 2;
      for (let k = 0; k < tuftCount; k++) {
        const tuftT = tuftCount === 1
          ? .3 + seeded(seedBase + 81) * .4
          : (k === 0 ? .18 + seeded(seedBase + 81) * .14
            : .68 + seeded(seedBase + 82) * .14);
        const tx = a[0] + dx * tuftT + nx * 1.5;
        const ty = a[1] + dy * tuftT + ny * 1.5;
        const tuftW = 16 + seeded(seedBase + 83 + k) * 5;
        const tuftH = 11 + seeded(seedBase + 85 + k) * 3.5;
        ov.ellipse(tx, ty + 1, tuftW / 2, 3.2)
          .fill({ color: 0x7f9040, alpha: .55 });
        const blades = 8;
        for (let blade = 0; blade < blades; blade++) {
          const f = blade / (blades - 1) - .5;
          const spread = f * tuftW;
          const lean = (seeded(seedBase + 90 + k * 11 + blade) - .62) * 7;
          const reach = tuftH * (1 - Math.abs(f) * .45)
            * (.8 + seeded(seedBase + 120 + k * 11 + blade) * .4);
          ov.moveTo(tx + ux * spread, ty + uy * spread)
            .lineTo(tx + ux * spread * 1.25 + nx * lean,
              ty + uy * spread * 1.25 + ny * lean - reach)
            .stroke({ width: 2.1,
              color: [0x5d7742, 0x7ba23f, 0x6e863a][blade % 3],
              alpha: .95 });
        }
      }
    }
  } else {
    g.poly(flat).stroke({ width: 2, color: 0x573a26, alpha: .35 });
  }
  ov.poly([c[0], c[1] - 19, c[0] + 38, c[1], c[0], c[1] + 19, c[0] - 38, c[1]])
    .stroke({ width: 1.2, color: 0xf6e5bd, alpha: .11 });
  // No mode grid/highlight (2026-12-28): targeting is exact, so the
  // soil stays quiet; only a subtle cream edge marks selection.
  if (props.selected) ov.poly(flat).stroke({ width: 2, color: 0xf6e5bd, alpha: .55 });
  if (cell.stage === "empty" && !cell.crop) {
    if (ct === "pond" || ct === "paddy") {
      const marker = makeSprite(props.emptyMarkerSprite || (ct === "pond" ? "lotus" : "rice"), 30);
      marker.position.set(c[0], c[1] + 7);
      marker.alpha = .8;
      view.addChild(marker);
    } else {
      // Empty soil: a small seed mound, varied +-15% in size and
      // +-8 degrees in tilt per plot (seeded) so empty plots do
      // not stamp identically; 2.5-3px #5A3D28 seed dots on top.
      const moundSeed = cell.col * 211 + cell.row * 97;
      const moundScale = .85 + seeded(moundSeed) * .3;
      const moundTilt = (seeded(moundSeed + 1) * 16 - 8) * Math.PI / 180;
      const cosT = Math.cos(moundTilt), sinT = Math.sin(moundTilt);
      const moundPoly = (cy: number, rx: number, ry: number): number[] => {
        const out: number[] = [];
        for (let i = 0; i < 14; i++) {
          const ang = i / 14 * Math.PI * 2;
          const ex = Math.cos(ang) * rx * moundScale;
          const ey = Math.sin(ang) * ry * moundScale;
          out.push(c[0] + ex * cosT - ey * sinT,
            cy + ex * sinT + ey * cosT);
        }
        return out;
      };
      ov.poly(moundPoly(c[1] + 4, 15, 6.8))
        .fill({ color: 0x573a26, alpha: .14 });
      ov.poly(moundPoly(c[1] + 2.4, 14.4, 6.8))
        .fill({ color: 0xb28b62, alpha: .65 });
      ov.poly(moundPoly(c[1] + .8, 10.8, 4.8))
        .fill({ color: 0xd8be96, alpha: .50 });
      for (let i = 0; i < 3; i++) {
        const sx = (i - 1) * 4.5 * moundScale
          + (seeded(moundSeed + 2 + i) - .5) * 2;
        const sy = (i === 1 ? -.5 : 1.5) * moundScale
          + (seeded(moundSeed + 5 + i) - .5) * 1.6;
        ov.circle(c[0] + sx * cosT - sy * sinT,
          c[1] + sx * sinT + sy * cosT,
          1.25 + seeded(moundSeed + 8 + i) * .25)
          .fill({ color: 0x5a3d28, alpha: .9 });
      }
    }
  }
  view.addChild(ov);
  return view;
}

export class SoilPlotView extends EntityViewBase<SoilPlotProps> {
  constructor(props: SoilPlotProps, makeSprite: SpriteMaker) {
    super(buildSoilPlotView(props, makeSprite), props);
  }
}
export function createSoilPlot(props: SoilPlotProps, makeSprite: SpriteMaker): SoilPlotView {
  return new SoilPlotView(props, makeSprite);
}
