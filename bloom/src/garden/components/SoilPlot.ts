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
  // Edge-break (b20270101-5): internal grid stays faint (.11 per
  // side, ~.20 where two plots share an edge); open edges get a
  // grass wash band, a 1px #7A5C3E perimeter at .28, tufts leaning
  // 6-10px over the rim every ~48px and pale stones every ~24px,
  // so the bed silhouette dissolves into the field.
  const open = props.openEdges ?? { ne: true, se: true, sw: true, nw: true };
  const edges: [boolean, number, number][] = [
    [open.ne, 0, 1], [open.se, 1, 2], [open.sw, 2, 3], [open.nw, 3, 0]];
  if (ct === "soil" || ct === "irrigation") {
    for (const [isOpen, ai, bi] of edges) {
      const a = pts[ai], b = pts[bi];
      if (!isOpen) {
        ov.moveTo(a[0], a[1]).lineTo(b[0], b[1])
          .stroke({ width: 1.6, color: 0x573a26, alpha: .11 });
        continue;
      }
      ov.moveTo(a[0], a[1]).lineTo(b[0], b[1])
        .stroke({ width: 11, color: 0x749a52, alpha: .28 });
      ov.moveTo(a[0], a[1]).lineTo(b[0], b[1])
        .stroke({ width: 1, color: 0x7a5c3e, alpha: .28 });
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      // Outward normal points away from the diamond centre.
      let nx = -dy / len, ny = dx / len;
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if ((mx + nx - c[0]) ** 2 + (my + ny - c[1]) ** 2
        < (mx - c[0]) ** 2 + (my - c[1]) ** 2) { nx = -nx; ny = -ny; }
      const seedBase = cell.col * 131 + cell.row * 57 + ai * 17;
      // Pale stones along the rim, ~every 24px of edge.
      for (const t of [.28, .72]) {
        const jitter = (seeded(seedBase + t * 10) - .5) * .12;
        const sx = a[0] + dx * (t + jitter) + nx * 2;
        const sy = a[1] + dy * (t + jitter) + ny * 2;
        ov.ellipse(sx, sy, 2.4, 1.5).fill({ color: 0xcfc4a8, alpha: .70 });
      }
      // One grass tuft per ~48px edge, blades leaning over the soil.
      const tuftT = .32 + seeded(seedBase + 3) * .36;
      const tx = a[0] + dx * tuftT + nx * 3, ty = a[1] + dy * tuftT + ny * 3;
      for (let blade = 0; blade < 5; blade++) {
        const spread = (blade - 2) * 2.6;
        const reach = 6 + seeded(seedBase + blade) * 4;
        ov.moveTo(tx + (dx / len) * spread, ty + (dy / len) * spread)
          .lineTo(tx - nx * reach + (dx / len) * spread * 1.7,
            ty - ny * reach + (dy / len) * spread * 1.7 - 2.5)
          .stroke({ width: 1.9, color: blade % 2 ? 0x5d7742 : 0x7ba23f,
            alpha: .85 });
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
      // Empty soil: a small seed mound, 20% down and paler
      // (#D8BE96 at .50) so it reads as loose earth with seeds,
      // not a pale plate; three seed dots mark the planting spot.
      ov.ellipse(c[0], c[1] + 4, 15, 6.8).fill({ color: 0x573a26, alpha: .14 });
      ov.ellipse(c[0], c[1] + 2.4, 14.4, 6.8).fill({ color: 0xb28b62, alpha: .65 });
      ov.ellipse(c[0], c[1] + .8, 10.8, 4.8).fill({ color: 0xd8be96, alpha: .50 });
      for (const [sx, sy] of [[-4.5, 1.5], [0, -.5], [4.5, 1.5]] as const)
        ov.circle(c[0] + sx, c[1] + sy, 1.35)
          .fill({ color: 0x6e4a2c, alpha: .8 });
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
