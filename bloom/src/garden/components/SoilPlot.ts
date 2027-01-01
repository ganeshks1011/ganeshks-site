import { cellCentre, cellPoly, gridPoint } from "../../geometry";
import { seeded } from "../../core/format";
import type { Cell, CellType } from "../../types";
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";

// Soil palette lightened ~+18% HSL lightness (b20270101-4):
// empty plots read as soft tilled earth, not a harsh brown board.
export const BIOME_SOIL = [0x8b5e43,0x8b5e43,0x906a44,0x826542,0x7e5d40,0x936d3f,0x8a613d,0x7b5e37,0x705a36];
export interface SoilPlotProps {
  cell: Cell; type: CellType; selected: boolean;
  fresh: boolean;
  emptyMarkerSprite?: string;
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
    props.fresh ? 0xb27552 : (BIOME_SOIL[Math.min(cell.row, BIOME_SOIL.length - 1)] || 0x8b5e43));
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
  g.poly(flat).fill({ color: (cell.col + cell.row) % 2 ? 0xf6e5bd : 0x39251f, alpha: .12 });
  view.addChild(g);
  if (ct === "soil" || ct === "irrigation") {
    const variant = ["soil_a", "soil_b", "soil_c", "soil_d"]
      [Math.floor(seeded(cell.col * 7 + cell.row * 13) * 4) % 4];
    const sp = makeSprite(variant, 97);
    sp.anchor.set(.5, .5);
    sp.position.set(c[0], c[1]);
    if (props.fresh) sp.tint = 0xffd9a8;
    view.addChild(sp);
    // Cream wash over the soil sprite: sprite tint can only darken,
    // so this lifts the baked-in browns ~+18% lightness and softens
    // the sprite's own dark outline (grid contrast down ~30%).
    ov.poly(flat).fill({ color: 0xf6e5bd, alpha: ct === "soil" ? .15 : .07 });
    // tilled furrows + clods over the sprite: soil texture at any zoom
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      const ax = pts[0][0] + (pts[3][0] - pts[0][0]) * t, ay = pts[0][1] + (pts[3][1] - pts[0][1]) * t;
      const bx = pts[1][0] + (pts[2][0] - pts[1][0]) * t, by = pts[1][1] + (pts[2][1] - pts[1][1]) * t;
      const ix = (bx - ax) * .07, iy = (by - ay) * .07;
      ov.moveTo(ax + ix, ay + iy).lineTo(bx - ix, by - iy)
        .stroke({ width: 2.4, color: 0x573a26, alpha: .15 });
      ov.moveTo(ax + ix, ay + iy + 2.4).lineTo(bx - ix, by - iy + 2.4)
        .stroke({ width: 1.8, color: 0xc79a63, alpha: .22 });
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
  g.poly(flat).stroke({ width: 2, color: 0x573a26, alpha: .55 });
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
      // empty soil: a clear seed mound at the diamond centre,
      // larger and lighter so the planting spot reads first
      ov.ellipse(c[0], c[1] + 5, 19, 8.5).fill({ color: 0x573a26, alpha: .18 });
      ov.ellipse(c[0], c[1] + 3, 18, 8.5).fill({ color: 0xa37044, alpha: .9 });
      ov.ellipse(c[0], c[1] + 1, 13.5, 6).fill({ color: 0xba926b, alpha: .95 });
      ov.circle(c[0], c[1], 3).fill({ color: 0xf6e5bd, alpha: .95 });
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
