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

// Perimeter round 4 (b20270101-10): round 3's scallops were too
// small and too frequent (8 per cell edge, ~8 screen px apart at
// 390 wide), so they averaged out to a 3-4px wobble and the pale
// rim still ran continuous underneath. Now each cell edge gets
// exactly two big features, one grass bite and one soil lobe,
// ~27 world px apart (~31 screen px at 390, the reviewer's
// 30-38px wavelength): three bites per long garden edge, two of
// them deep intrusions (10-14 screen px in, 22-26 wide; the
// middle cell's bite is shallower so intrusions land near the
// third-points, not in a row of three). Lobes spill 7-9 screen
// px out but never past ~8 world px, inside round 3's envelope,
// so side margins and sign clearance hold. No straight feather
// strokes and no continuous rim line: both reinforced the board
// silhouette the scallops exist to break.
const RIM_FEATURES_PER_EDGE = 2;
// Near the field grass (#96a75d sampled at 390) so a bite reads
// as the field eating in, not a moss patch on the soil.
const GRASS_BITE_COLOURS = [0x93a452, 0x8b9c4a, 0x9cab58, 0x87984a];
const GRASS_BLADE_COLOURS = [0x5d7742, 0x7ba23f, 0x6e863a];
const GRASS_WASH = 0x749a52;

/** Irregular ellipse outline: radii jittered per vertex (seeded)
 *  so lobes read grown, not stamped. Axes are unit vectors. */
function lobedPoints(centre: Vec, along: Vec, normal: Vec,
  radiusAlong: number, radiusNormal: number, seed: number,
  jitterAmount = .15, vertices = 12): number[] {
  const points: number[] = [];
  for (let i = 0; i < vertices; i++) {
    const angle = i / vertices * Math.PI * 2;
    const jitter = 1 - jitterAmount
      + seeded(seed + i * 7) * jitterAmount * 2;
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
  // Short blades leaning in over the soil from the bite.
  for (let blade = 0; blade < 3; blade++) {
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
  // No cream wash on the lobe: it kept the pale rim strip
  // running continuous through the scallops (round 4).
  ov.poly(lobe).fill(edge.soilColour);
  ov.poly(lobe).fill({ color: GRASS_WASH, alpha: .08 });
}

interface RimFeature {
  kind: "bite" | "lobe";
  /** Position along the edge, 0..1. */
  t: number;
  seed: number;
}

/** The two rim features for one open edge (one bite, one lobe,
 *  seeded order), shared by the spill wedge and the rim itself
 *  so both break the silhouette at the same places. */
function planRimFeatures(seedBase: number): RimFeature[] {
  const biteFirst = seeded(seedBase + 201) < .5;
  return [0, 1].map((i) => ({
    kind: (i === 0) === biteFirst ? "bite" as const : "lobe" as const,
    t: (i + .5) / RIM_FEATURES_PER_EDGE
      + (seeded(seedBase + 200 + i * 31) - .5) * .07,
    seed: seedBase + 200 + i * 31,
  }));
}

/** Scalloped rim along one open edge: one big grass bite and one
 *  soil lobe covering the sprite's straight outline. A deep bite
 *  is a grass intrusion 10-14 screen px deep at 390 wide; a
 *  shallow bite still breaks the line by 7-9px. */
function drawScallopedRim(ov: SoilGraphics, edge: RimEdge,
  features: RimFeature[], deepIntrusion: boolean): void {
  const dx = edge.to[0] - edge.from[0], dy = edge.to[1] - edge.from[1];
  for (const feature of features) {
    const { seed, t } = feature;
    const edgeX = edge.from[0] + dx * t, edgeY = edge.from[1] + dy * t;
    if (feature.kind === "bite") {
      const offset = deepIntrusion ? -1.5 : -1;
      const radiusNormal = deepIntrusion
        ? 7.5 + seeded(seed + 5) * 1.5
        : 5.5 + seeded(seed + 5) * 1;
      drawGrassBite(ov,
        [edgeX + edge.outward[0] * offset,
          edgeY + edge.outward[1] * offset],
        edge, 9.5 + seeded(seed + 4) * 1.5, radiusNormal, seed);
    } else {
      const offset = 2;
      drawSoilLobe(ov,
        [edgeX + edge.outward[0] * offset,
          edgeY + edge.outward[1] * offset],
        edge, 8.5 + seeded(seed + 4) * 2,
        4.8 + seeded(seed + 5) * 1, seed);
    }
  }
}

/** Bite a convex corner (two open edges meet) with grass pulled
 *  toward the plot centre, chopping the rhombus point. Left and
 *  bottom corners get the big bite (another ~8-12 screen px at
 *  390 than round 3's token rounding; the left corner by the
 *  farmer read muddiest), top and right a medium one. */
function drawRoundedCorner(ov: SoilGraphics, corner: Vec,
  centre: Vec, seed: number): void {
  const relX = corner[0] - centre[0], relY = corner[1] - centre[1];
  const bigBite = relX < -40 || relY > 20;
  const pullWorld = bigBite ? 8.5 : 6;
  const dist = Math.hypot(relX, relY) || 1;
  const biteCentre: Vec = [
    corner[0] - relX / dist * pullWorld,
    corner[1] - relY / dist * pullWorld];
  const colour = GRASS_BITE_COLOURS[
    Math.floor(seeded(seed) * GRASS_BITE_COLOURS.length)
    % GRASS_BITE_COLOURS.length];
  ov.poly(lobedPoints(biteCentre, [1, 0], [0, 1],
    bigBite ? 11 : 9, bigBite ? 8 : 6.5, seed))
    .fill({ color: colour, alpha: .96 });
}

/** Empty soil reads "plant here", not dead brown: a raked seed
 *  bed (seeded tilt/size) with three furrow rows and a row of
 *  seed dots. Round 4: the outline is lumpier (9 vertices,
 *  +-22% radius jitter, ~4 screen px irregularities at 390) and
 *  the nested pale inner oval is gone, so it stops reading as a
 *  perfect plate; the bed itself is a step darker and the
 *  furrows darker and ~2 screen px wide. No sprout: nothing is
 *  planted yet. */
function drawEmptySeedBed(ov: SoilGraphics, centre: Vec,
  cell: Cell): void {
  const seed = cell.col * 211 + cell.row * 97;
  const scale = .9 + seeded(seed) * .2;
  const tilt = (seeded(seed + 1) * 10 - 5) * Math.PI / 180;
  const along: Vec = [Math.cos(tilt), Math.sin(tilt)];
  const normal: Vec = [-Math.sin(tilt), Math.cos(tilt)];
  const bed = (dy: number, rx: number, ry: number, atSeed: number) =>
    lobedPoints([centre[0], centre[1] + dy], along, normal,
      rx * scale, ry * scale, atSeed, .22, 9);
  ov.poly(bed(5, 23, 9, seed + 10))
    .fill({ color: 0x573a26, alpha: .16 });
  ov.poly(bed(2, 22, 9, seed + 30))
    .fill({ color: 0xbb9868, alpha: .60 });
  // Furrow rows run down-right, the iso planting direction, with
  // seeded lengths so the rows do not end in a stamped line.
  const rowDir: Vec = [.894, .447];
  const rowNormal: Vec = [-.447, .894];
  for (let row = -1; row <= 1; row++) {
    const cx = centre[0] + rowNormal[0] * row * 4.6 * scale;
    const cy = centre[1] + 1 + rowNormal[1] * row * 4.6 * scale;
    const half = (11 + seeded(seed + 40 + row) * 3) * scale;
    ov.moveTo(cx - rowDir[0] * half, cy - rowDir[1] * half)
      .lineTo(cx + rowDir[0] * half, cy + rowDir[1] * half)
      .stroke({ width: 1.7, color: 0x6f4c2c, alpha: .55 });
  }
  // Seed dots along the middle row: ~3 screen px across at 390,
  // centres at least 7 screen px apart, no pale highlight speck.
  for (let i = 0; i < 4; i++) {
    const alongRow = (i - 1.5) * 6.8 * scale
      + (seeded(seed + 70 + i) - .5) * 1.2;
    const sx = centre[0] + rowDir[0] * alongRow;
    const sy = centre[1] + 1 + rowDir[1] * alongRow;
    ov.circle(sx, sy, 1.3).fill({ color: 0x4a3018, alpha: .95 });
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
  // Perimeter treatment (rounds 2-4, reviewer specs): the clean
  // diamond silhouette is broken by the scalloped rim above
  // (big grass bites in, soil lobes out), bitten corners, tufts
  // straddling the rim and occasional stone clusters; internal
  // grid .06 per side (~.12 shared). Visual only: hit geometry,
  // cell geometry and camera are untouched, everything is seeded
  // so every screenshot of the same garden is identical.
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
      // Round 4: no straight feather halo and no continuous rim
      // line (both reinforced the straight board edge and read
      // as a sand path). The spill wedge between the straight
      // edge and the scalloped rim follows the two rim features
      // (in at the bite, out at the lobe, corners on the diamond
      // so neighbouring plots still meet), with no cream wash,
      // so the pale sprite rim only shows in the gaps between
      // features instead of running the whole edge.
      const features = planRimFeatures(seedBase);
      const rim: [number, number][] = [[a[0], a[1]]];
      for (const feature of features) {
        const off = feature.kind === "bite" ? -3 : 3.5;
        rim.push([a[0] + dx * feature.t + nx * off,
          a[1] + dy * feature.t + ny * off]);
        rim.push([a[0] + dx * (feature.t + .25),
          a[1] + dy * (feature.t + .25)]);
      }
      rim.pop();
      rim.push([b[0], b[1]]);
      const spill = [...rim, b, a].flat();
      ov.poly(spill).fill(soilColour);
      ov.poly(spill).fill({ color: 0x749a52, alpha: .12 });
      // Scalloped rim over the sprite outline, plus a bitten
      // corner where this edge meets the previous open edge.
      // Deep intrusions on two of every three cells along an
      // edge (position varies with col on NE/SW edges, row on
      // SE/NW), so a long edge gets two intrusions, not three.
      const rimEdge: RimEdge = { from: a, to: b, along: [ux, uy],
        outward: [nx, ny], seedBase, soilColour };
      const posAlongEdge = edgeIndex % 2 === 0 ? cell.col : cell.row;
      drawScallopedRim(ov, rimEdge, features, posAlongEdge % 3 !== 1);
      const previousOpen = edges[(edgeIndex + edges.length - 1)
        % edges.length][0];
      if (previousOpen)
        drawRoundedCorner(ov, a, c, seedBase + 500);
      // Faint rim line only in the gaps between features (near
      // the corners and the middle), ~1 screen px at 390 and
      // broken over most of its length.
      for (const [t0, t1] of [[0, .09], [.455, .545], [.91, 1]] as const)
        ov.moveTo(a[0] + dx * t0, a[1] + dy * t0)
          .lineTo(a[0] + dx * t1, a[1] + dy * t1)
          .stroke({ width: 1, color: 0x7a5c3e, alpha: .10 });
      // Pale stones only on ~40% of edges, as one cluster of
      // 2-3 stones 11-14 screen px across at 390: round 3's
      // cluster on every edge read as isolated pale specks and
      // a dotted outline reinforcing the board shape.
      if (seeded(seedBase + 60) < .4) {
        const stoneT = .22 + seeded(seedBase + 61) * .56;
        const stoneOut = 1 + seeded(seedBase + 62) * 3;
        const scx = a[0] + dx * stoneT + nx * stoneOut;
        const scy = a[1] + dy * stoneT + ny * stoneOut;
        const stoneCols = [0xcfc4a8, 0xbfb294, 0xdcd2b8];
        const stoneCount = seeded(seedBase + 75) < .5 ? 2 : 3;
        for (let i = 0; i < stoneCount; i++) {
          const along = (i - (stoneCount - 1) / 2)
            * (6 + seeded(seedBase + 63 + i) * 2);
          const sx = scx + ux * along + nx * (seeded(seedBase + 66 + i) * 3 - 1.5);
          const sy = scy + uy * along + ny * (seeded(seedBase + 66 + i) * 3 - 1.5);
          const rx = 4.6 + seeded(seedBase + 69 + i) * 1.6;
          ov.ellipse(sx, sy + 1.2, rx, rx * .6)
            .fill({ color: 0x4a3423, alpha: .18 });
          ov.ellipse(sx, sy, rx, rx * .62)
            .fill({ color: stoneCols[i % 3], alpha: .95 });
        }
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
