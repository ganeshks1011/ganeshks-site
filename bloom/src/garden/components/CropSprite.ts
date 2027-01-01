import { cellCentre, CROP_BASE_Y } from "../../geometry";
import { seeded } from "../../core/format";
import { harvestsLeft, isPerennial } from "../../plants/index";
import { mysteryReveal, variantTint } from "../../systems/index";
import type { Cell, CropDef } from "../../types";
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";
import { createDropletBadge, createHarvestPips, createRipeGlow } from "./Indicator";

export interface CropAnimEntry {
  sp: InstanceType<typeof PIXI.Sprite>; baseY: number; phase: number;
  spark: InstanceType<typeof PIXI.Graphics> | null;
  glow: InstanceType<typeof PIXI.Graphics> | null;
}
export interface CropSpriteProps { cell: Cell; crop: CropDef; selected: boolean; pendingHarvest?: boolean; scale?: number }
export interface CropSpriteDeps {
  makeSprite: SpriteMaker;
  onAnim: (entry: CropAnimEntry) => void;
  onProgressRing: (ring: InstanceType<typeof PIXI.Graphics>, cell: Cell) => void;
  onDroplet: (ring: InstanceType<typeof PIXI.Graphics>,
    droplet: InstanceType<typeof PIXI.Sprite>, baseScale: number) => void;
}
function applyCropTint(sprite: InstanceType<typeof PIXI.Sprite>, cell: Cell, crop: CropDef): void {
  if (cell.variant) {
    // Keepsake colour variant (PR-181): palette-shifted parent.
    sprite.tint = variantTint(crop.colour ?? 0xf4b8c9);
    return;
  }
  if (crop.ph) {
    const k = Math.floor(seeded(cell.col * 3 + cell.row * 7) * 3) % 3;
    sprite.tint = [0x8fb4f0, 0xffffff, 0xf7b8c9][k];
  }
}
/** Crop view anchored to cellCentre + CROP_BASE_Y at every stage. */
function buildCropSpriteView(props: CropSpriteProps, deps: CropSpriteDeps) {
  const { cell, crop } = props;
  const scale = props.scale ?? 1;
  const [cx, cy] = cellCentre(cell);
  const view = new PIXI.Container();
  view.label = `crop-${cell.crop}-${cell.stage}`;
  view.position.set(cx, cy);
  view.zIndex = cy + 24;
  const makeSprite = deps.makeSprite;
  const reveal = cell.mystery ? mysteryReveal(cell.stage) : "known";
  // Contact shadow grounds the crop in the soil (edge-break pass):
  // soft ellipse at the base, sized by stage, no sprite growth.
  const shadowRx = cell.stage === "ripe" ? 26
    : cell.stage === "young" ? 22 : cell.stage === "resting" ? 20 : 16;
  const shadow = new PIXI.Graphics();
  shadow.ellipse(0, CROP_BASE_Y + 2, shadowRx, shadowRx * .32)
    .fill({ color: 0x4a3423, alpha: .18 });
  view.addChild(shadow);
  if (cell.stage === "sprout") {
    const sd = seeded(cell.col * 31 + cell.row * 17);
    // Before watering a sown plot must not read ripe: no crop sprite
    // at all, only the tinted sprout below. After watering a small
    // green-tinted mini hints identity without fruit/flower colour.
    // Mystery sprout (PR-183): fully generic, no identity hint.
    if (cell.watered && reveal !== "hidden") {
      const mini = makeSprite(crop.sprite, (17 + sd * 5) * scale);
      mini.alpha = .5; mini.tint = 0x9fc47a; mini.x = 0; mini.y = CROP_BASE_Y;
      if (sd > .5) mini.scale.x *= -1;
      view.addChild(mini);
    }
    const sprout = makeSprite("sakura_sprout",
      (reveal === "hidden" ? 33 : 21 + sd * 12) * scale);
    sprout.x = 0; sprout.y = CROP_BASE_Y;
    sprout.tint = reveal === "hidden" ? 0xbfe3a0
      : ({ fruit: 0xcde8a8, flower: 0xf6d3e0, veg: 0xa8d47a, herb: 0x8fd8b0,
      legume: 0xe0eab0, tree: 0xb0cc90, water: 0xa8dce8, grain: 0xe8dda8 } as Record<string, number>)[crop.family] || 0xffffff;
    if (sd <= .5) sprout.scale.x *= -1;
    view.addChild(sprout);
    // Mystery sprout marker: tiny cream garden tag in the soil,
    // so the plot is findable without giving anything away.
    if (reveal === "hidden") {
      // One marker only: the soil tag. No floating bubble (the
      // badge belongs to the young stage, then nothing at ripe).
      const tag = new PIXI.Graphics();
      tag.ellipse(0, CROP_BASE_Y + 1, 15, 5)
        .fill({ color: 0xb08d5f, alpha: .5 });
      // Tag sits left: the water-drop badge owns the right side.
      tag.moveTo(-16, CROP_BASE_Y + 4).lineTo(-19, CROP_BASE_Y - 12)
        .stroke({ width: 2.6, color: 0x5d4028 });
      tag.roundRect(-31, CROP_BASE_Y - 30, 24, 18, 2).fill(0xfff3d6)
        .stroke({ width: 2, color: 0x5d4028 });
      view.addChild(tag);
      const tagQ = new PIXI.Text({
        text: "?",
        style: { fontFamily: "system-ui", fontSize: 13,
          fontWeight: "900", fill: 0x5d4028 },
      });
      tagQ.anchor.set(.5);
      tagQ.position.set(-19, CROP_BASE_Y - 21);
      view.addChild(tagQ);
    }
  } else if (cell.stage === "young") {
    const sd = seeded(cell.col * 13 + cell.row * 29);
    const sp = makeSprite(crop.sprite, (42 + sd * 11) * scale);
    sp.x = 0; sp.y = CROP_BASE_Y; sp.alpha = .92; sp.tint = 0xdcebc8;
    if (sd > .5) sp.scale.x *= -1;
    applyCropTint(sp, cell, crop);
    if (reveal === "hint") {
      // Mystery young (PR-183): generic leaves + closed buds in
      // the crop's colour. No open petals, no ripe silhouette:
      // a hint, never the answer. Name waits in the plant sheet.
      const leaves = makeSprite("sakura_sprout", 44 * scale);
      leaves.x = 0; leaves.y = CROP_BASE_Y; leaves.tint = 0x9fc47a;
      view.addChild(leaves);
      const leafBase = makeSprite("sakura_sprout", 33 * scale);
      leafBase.x = -12; leafBase.y = CROP_BASE_Y + 2;
      leafBase.tint = 0x8fbc6a; leafBase.scale.x *= -1;
      view.addChild(leafBase);
      // Buds stay pale green-cream: hue is part of the reveal.
      const budColour = 0x93b96a;
      const buds = new PIXI.Graphics();
      for (const [bx, by, r] of [[-12, -28, 7], [2, -38, 8.5],
          [14, -26, 6.5]] as const) {
        buds.moveTo(bx * .4, CROP_BASE_Y - 4)
          .lineTo(bx, by + r)
          .stroke({ width: 2.8, color: 0x5d7742 });
        // Round closed bud: no species silhouette, no colour
        // promise (a pointed white bud reads as a tulip).
        buds.ellipse(bx, by, r * .82, r).fill(budColour)
          .stroke({ width: 1.6, color: 0x5d7742, alpha: .85 });
        buds.poly([bx - r * .85, by + r * .35, bx + r * .85,
          by + r * .35, bx, by + r * 1.3]).fill(0x6e9a4e)
          .stroke({ width: 1.3, color: 0x46632f, alpha: .9 });
        buds.ellipse(bx - r * .25, by - r * .3, r * .2, r * .38)
          .fill({ color: 0xd8e8b8, alpha: .55 });
      }
      view.addChild(buds);
      const badge = new PIXI.Graphics();
      badge.circle(0, -58, 10.5).fill(0xfff3d6)
        .stroke({ width: 2, color: 0x8a5a2a });
      view.addChild(badge);
      const q = new PIXI.Text({
        text: "?",
        style: { fontFamily: "system-ui", fontSize: 15,
          fontWeight: "900", fill: 0x8a5a2a },
      });
      q.anchor.set(.5); q.position.set(0, -58);
      view.addChild(q);
    } else {
      view.addChild(sp);
    }
    const ring = new PIXI.Graphics();
    ring.position.set(-29, 13); ring.scale.set(.8);
    view.addChild(ring);
    deps.onProgressRing(ring, cell);
    if (reveal !== "hint") deps.onAnim({ sp, baseY: CROP_BASE_Y, phase: cell.col * 1.7 + cell.row, spark: null, glow: null });
  } else if (cell.stage === "resting") {
    const sp = makeSprite(crop.sprite, 48 * scale);
    sp.y = CROP_BASE_Y; sp.alpha = .55; sp.tint = 0xb8c4a8;
    applyCropTint(sp, cell, crop);
    view.addChild(sp);
    const z = new PIXI.Text({
      text: "z z",
      style: { fontFamily: "system-ui", fontSize: 13, fontWeight: "900", fill: 0x5d7742 },
    });
    z.anchor.set(.5); z.position.set(24, -26);
    view.addChild(z);
  } else if (cell.stage === "ripe") {
    const glow = createRipeGlow();
    view.addChild(glow);
    if (cell.crop === "sakura_ajisai") {
      const halo = new PIXI.Graphics();
      halo.circle(0, -28, 30).fill({ color: 0xf4a9c0, alpha: .45 });
      view.addChild(halo);
    }
    const sp = makeSprite(crop.sprite, 64 * scale);
    sp.y = CROP_BASE_Y;
    applyCropTint(sp, cell, crop);
    view.addChild(sp);
    const spark = new PIXI.Graphics();
    spark.poly([0,-6,2,-2,6,0,2,2,0,6,-2,2,-6,0,-2,-2]).fill(0xf8b500);
    spark.position.set(-25, -32); spark.scale.set(.8);
    view.addChild(spark);
    deps.onAnim({ sp, baseY: CROP_BASE_Y, phase: cell.col, spark, glow });
  }
  if (cell.crop && (cell.stage === "sprout" || cell.stage === "young") && !cell.watered) {
    const badge = createDropletBadge(makeSprite);
    view.addChild(badge.ring, badge.droplet);
    deps.onDroplet(badge.ring, badge.droplet, badge.baseScale);
  }
  if (props.pendingHarvest) {
    // Boy is coming: gold ring stays until contact so the tap
    // reads as accepted, not ignored (PR-071).
    const ring = new PIXI.Graphics();
    ring.label = "pendingHarvest";
    ring.ellipse(0, CROP_BASE_Y, 34, 15)
      .stroke({ width: 3, color: 0xf8b500, alpha: .95 });
    ring.ellipse(0, CROP_BASE_Y, 40, 18)
      .stroke({ width: 2, color: 0xfff8e6, alpha: .8 });
    view.addChild(ring);
  }
  if (cell.crop && isPerennial(cell.crop) && props.selected) {
    view.addChild(createHarvestPips(crop.harvests || 1, harvestsLeft(cell)));
  }
  return view;
}

export class CropSpriteView extends EntityViewBase<CropSpriteProps> {
  constructor(props: CropSpriteProps, deps: CropSpriteDeps) {
    super(buildCropSpriteView(props, deps), props);
  }
}
export function createCropSprite(props: CropSpriteProps, deps: CropSpriteDeps): CropSpriteView {
  return new CropSpriteView(props, deps);
}
