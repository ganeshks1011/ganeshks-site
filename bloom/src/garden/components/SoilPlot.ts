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

type SoilGraphics = InstanceType<typeof PIXI.Graphics>;
type Vec = readonly [number, number];

// Perimeter round 3 (b20270101-9): round 2's jitter/spill sat
// OUTSIDE the soil sprite, whose own baked outline still ran as
// one straight dark line along every open edge, so the bed read
// as a rhombus pasted on grass. The fix is at the edge itself:
// a continuous scalloped rim of alternating grass bites (covering
// the sprite outline, grass encroaching) and soil lobes (bed
// spilling out), seeded, so no straight segment survives. Lobes
// reach at most ~9 world px out (same envelope as round 2's
// spill + feather), so side margins and sign clearance hold.
const RIM_LOBES_PER_EDGE = 8;
const GRASS_BITE_COLOURS = [0x8b9a44, 0x849843, 0x96a44a, 0x7f9040];
const GRASS_BLADE_COLOURS = [0x5d7742, 0x7ba23f, 0x6e863a];
const CREAM_WASH = 0xf6e5bd;
const GRASS_WASH = 0x749a52;

/** Irregular ellipse outline: radii jittered per vertex (seeded)
 *  so lobes read grown, not stamped. Axes are unit vectors. */
function lobedPoints(centre: Vec, along: Vec, normal: Vec,
  radiusAlong: number, radiusNormal: number, seed: number): number[] {
  const points: number[] = [];
  const vertices = 12;
  for (let i = 0; i < vertices; i++) {
    const angle = i / vertices * Math.PI * 2;
    const jitter = .84 + seeded(seed + i * 7) * .3;
    const a = Math.cos(angle) * radiusAlong * jitter;
    const n = Math.sin(angle) * radiusNormal * jitter;
    points.push(centre[0] + along[0] * a + normal[0] * n,
      centre[1] + along[1] * a + normal[1] * n);
  }
  return points;
}

interface RimEdge {
  from: Vec; to: Vec; along: Vec; outward: Vec;
  seedBase: number; soilColour: number;
}

function drawGrassBite(ov: SoilGraphics, centre: Vec, edge: RimEdge,
  radiusAlong: number, radiusNormal: number, seed: number): void {
  const colour = GRASS_BITE_COLOURS[
    Math.floor(seeded(seed + 1) * GRASS_BITE_COLOURS.length)
    % GRASS_BITE_COLOURS.length];
  ov.poly(lobedPoints(centre, edge.along, edge.outward,
    radiusAlong, radiusNormal, seed))
    .fill({ color: colour, alpha: .96 });
  // Two short blades leaning in over the soil from the bite.
  for (let blade = 0; blade < 2; blade++) {
    const spread = (seeded(seed + 20 + blade) - .5) * radiusAlong;
    const reach = 5 + seeded(seed + 24 + blade) * 3;
    const baseX = centre[0] + edge.along[0] * spread;
    const baseY = centre[1] + edge.along[1] * spread;
    ov.moveTo(baseX, baseY)
      .lineTo(baseX - edge.outward[0] * reach * .55,
        baseY - edge.outward[1] * reach * .55 - reach * .8)
      .stroke({ width: 1.9,
        color: GRASS_BLADE_COLOURS[blade % GRASS_BLADE_COLOURS.length],
        alpha: .85 });
  }
}

function drawSoilLobe(ov: SoilGraphics, centre: Vec, edge: RimEdge,
  radiusAlong: number, radiusNormal: number, seed: number): void {
  const lobe = lobedPoints(centre, edge.along, edge.outward,
    radiusAlong, radiusNormal, seed);
  ov.poly(lobe).fill(edge.soilColour);
  ov.poly(lobe).fill({ color: CREAM_WASH, alpha: .12 });
  ov.poly(lobe).fill({ color: GRASS_WASH, alpha: .10 });
}

/** Scalloped rim along one open edge: alternating seeded grass
 *  bites and soil lobes covering the sprite's straight outline. */
function drawScallopedRim(ov: SoilGraphics, edge: RimEdge): void {
  const dx = edge.to[0] - edge.from[0], dy = edge.to[1] - edge.from[1];
  for (let i = 0; i < RIM_LOBES_PER_EDGE; i++) {
    const seed = edge.seedBase + 200 + i * 31;
    const t = (i + .5) / RIM_LOBES_PER_EDGE
      + (seeded(seed) - .5) * .05;
    const edgeX = edge.from[0] + dx * t, edgeY = edge.from[1] + dy * t;
    if (seeded(seed + 2) < .55) {
      const offset = -1.5 + seeded(seed + 3) * 2.5;
      drawGrassBite(ov,
        [edgeX + edge.outward[0] * offset,
          edgeY + edge.outward[1] * offset],
        edge, 6.5 + seeded(seed + 4) * 3, 4 + seeded(seed + 5) * 1.8,
        seed);
    } else {
      const offset = 2 + seeded(seed + 3) * 2;
      drawSoilLobe(ov,
        [edgeX + edge.outward[0] * offset,
          edgeY + edge.outward[1] * offset],
        edge, 5.5 + seeded(seed + 4) * 3, 3.2 + seeded(seed + 5) * 1.6,
        seed);
    }
  }
}

/** Round a convex corner (two open edges meet) with a grass bite
 *  pulled toward the plot centre, chopping the rhombus point. */
function drawRoundedCorner(ov: SoilGraphics, corner: Vec,
  centre: Vec, seed: number): void {
  const pull = .16;
  const biteCentre: Vec = [
    corner[0] + (centre[0] - corner[0]) * pull,
    corner[1] + (centre[1] - corner[1]) * pull];
  const colour = GRASS_BITE_COLOURS[
    Math.floor(seeded(seed) * GRASS_BITE_COLOURS.length)
    % GRASS_BITE_COLOURS.length];
  ov.poly(lobedPoints(biteCentre, [1, 0], [0, 1], 7, 4.2, seed))
    .fill({ color: colour, alpha: .96 });
}

/** Empty soil reads "plant here", not dead brown: a pale raked
 *  seed bed (lobed, seeded tilt/size) with three furrow rows and
 *  a row of seed dots, clearly lighter than planted soil under a
 *  crop shadow. No sprout: nothing is planted yet. */
function drawEmptySeedBed(ov: SoilGraphics, centre: Vec,
  cell: Cell): void {
  const seed = cell.col * 211 + cell.row * 97;
  const scale = .9 + seeded(seed) * .2;
  const tilt = (seeded(seed + 1) * 10 - 5) * Math.PI / 180;
  const along: Vec = [Math.cos(tilt), Math.sin(tilt)];
  const normal: Vec = [-Math.sin(tilt), Math.cos(tilt)];
  const bed = (dy: number, rx: number, ry: number, atSeed: number) =>
    lobedPoints([centre[0], centre[1] + dy], along, normal,
      rx * scale, ry * scale, atSeed);
  ov.poly(bed(5, 23, 9, seed + 10))
    .fill({ color: 0x573a26, alpha: .16 });
  ov.poly(bed(2, 22, 9, seed + 30))
    .fill({ color: 0xc7a678, alpha: .62 });
  ov.poly(bed(.4, 16.5, 6.8, seed + 50))
    .fill({ color: 0xdec39c, alpha: .55 });
  // Furrow rows run down-right, the iso planting direction.
  const rowDir: Vec = [.894, .447];
  const rowNormal: Vec = [-.447, .894];
  for (let row = -1; row <= 1; row++) {
    const cx = centre[0] + rowNormal[0] * row * 4.6 * scale;
    const cy = centre[1] + 1 + rowNormal[1] * row * 4.6 * scale;
    const half = 12.5 * scale;
    ov.moveTo(cx - rowDir[0] * half, cy - rowDir[1] * half)
      .lineTo(cx + rowDir[0] * half, cy + rowDir[1] * half)
      .stroke({ width: 1.6, color: 0x8a6540, alpha: .38 });
  }
  // Seed dots along the middle row.
  for (let i = 0; i < 4; i++) {
    const alongRow = (i - 1.5) * 6.4 * scale
      + (seeded(seed + 70 + i) - .5) * 1.6;
    const sx = centre[0] + rowDir[0] * alongRow;
    const sy = centre[1] + 1 + rowDir[1] * alongRow;
    ov.circle(sx, sy, 2).fill({ color: 0x5a3d28, alpha: .95 });
    ov.circle(sx - .6, sy - .6, .7)
      .fill({ color: 0xf6e5bd, alpha: .8 });
  }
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
  // Faint checker so neighbouring plots stay separable without
  // reading as deck tiles (round 3: .07 -> .04, one bed first).
  g.poly(flat).fill({ color: (cell.col + cell.row) % 2 ? 0xf6e5bd : 0x39251f, alpha: .04 });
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
    // Empty soil is paler, freshly raked earth; planted soil sits
    // darker under its crop. The value gap is the distinction.
    if (ct === "soil" && cell.stage === "empty" && !cell.crop)
      ov.poly(flat).fill({ color: 0xf6e5bd, alpha: .10 });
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
    for (let edgeIndex = 0; edgeIndex < edges.length; edgeIndex++) {
      const [isOpen, ai, bi] = edges[edgeIndex];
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
      // Grass feather halo, much fainter than round 2: straight
      // strokes reinforce the straight edge, so the scalloped rim
      // below does the softening and this is only a soft glow.
      for (const [w, alpha] of [[12, .07], [7, .06]] as const)
        ov.moveTo(a[0], a[1]).lineTo(b[0], b[1])
          .stroke({ width: w, color: 0x7f9040, alpha });
      // Jittered edge line: 5 seeded vertices, corners kept near
      // the diamond so neighbouring plots still meet, interior
      // vertices spill soil out 4-7px or bite grass in up to 4px.
      const rim: [number, number][] = [];
      for (let i = 0; i <= 4; i++) {
        const t = i / 4;
        const r = seeded(seedBase + 40 + i * 3);
        const off = (i === 0 || i === 4) ? r * 2 - .5
          : r < .38 ? -(4 + r / .38 * 3) : 4 + (r - .38) * 4.8;
        rim.push([a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]);
      }
      // Soil spill between the straight edge and the jittered rim.
      const spill = [...rim, b, a].flat();
      ov.poly(spill).fill(soilColour);
      ov.poly(spill).fill({ color: 0xf6e5bd, alpha: .12 });
      ov.poly(spill).fill({ color: 0x749a52, alpha: .10 });
      // Scalloped rim over the sprite outline (round 3), plus a
      // rounded bite where this edge meets the previous open
      // edge at a convex corner.
      const rimEdge: RimEdge = { from: a, to: b, along: [ux, uy],
        outward: [nx, ny], seedBase, soilColour };
      drawScallopedRim(ov, rimEdge);
      const previousOpen = edges[(edgeIndex + edges.length - 1)
        % edges.length][0];
      if (previousOpen)
        drawRoundedCorner(ov, a, c, seedBase + 500);
      // Perimeter line follows the jitter, faint (round 3: .08).
      ov.moveTo(rim[0][0], rim[0][1]);
      for (let i = 1; i <= 4; i++) ov.lineTo(rim[i][0], rim[i][1]);
      ov.stroke({ width: .8, color: 0x7a5c3e, alpha: .08 });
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
  // Inner cream diamond, fainter in round 3 (.11 -> .06) and
  // skipped on empty soil, where the seed bed carries the read;
  // a stamped diamond on every plot was board/grid language.
  if (!(ct === "soil" && cell.stage === "empty" && !cell.crop))
    ov.poly([c[0], c[1] - 19, c[0] + 38, c[1], c[0], c[1] + 19, c[0] - 38, c[1]])
      .stroke({ width: 1.2, color: 0xf6e5bd, alpha: .06 });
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
      drawEmptySeedBed(ov, c, cell);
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
