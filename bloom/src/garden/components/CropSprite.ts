import { cellCentre, CROP_BASE_Y } from "../../geometry";
import { seeded } from "../../core/format";
import { harvestsLeft, isPerennial } from "../../plants/catalog";
import { variantTint } from "../../systems/index";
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
export interface CropSpriteProps { cell: Cell; crop: CropDef; selected: boolean; pendingHarvest?: boolean }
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
  const [cx, cy] = cellCentre(cell);
  const view = new PIXI.Container();
  view.label = `crop-${cell.crop}-${cell.stage}`;
  view.position.set(cx, cy);
  view.zIndex = cy + 24;
  const makeSprite = deps.makeSprite;
  if (cell.stage === "sprout") {
    const sd = seeded(cell.col * 31 + cell.row * 17);
    // Before watering a sown plot must not read ripe: no crop sprite
    // at all, only the tinted sprout below. After watering a small
    // green-tinted mini hints identity without fruit/flower colour.
    if (cell.watered) {
      const mini = makeSprite(crop.sprite, 15 + sd * 5);
      mini.alpha = .5; mini.tint = 0x9fc47a; mini.x = 0; mini.y = CROP_BASE_Y;
      if (sd > .5) mini.scale.x *= -1;
      view.addChild(mini);
    }
    const sprout = makeSprite("sakura_sprout", 19 + sd * 11);
    sprout.x = 0; sprout.y = CROP_BASE_Y;
    sprout.tint = ({ fruit: 0xcde8a8, flower: 0xf6d3e0, veg: 0xa8d47a, herb: 0x8fd8b0,
      legume: 0xe0eab0, tree: 0xb0cc90, water: 0xa8dce8, grain: 0xe8dda8 } as Record<string, number>)[crop.family] || 0xffffff;
    if (sd <= .5) sprout.scale.x *= -1;
    view.addChild(sprout);
  } else if (cell.stage === "young") {
    const sd = seeded(cell.col * 13 + cell.row * 29);
    const sp = makeSprite(crop.sprite, 38 + sd * 10);
    sp.x = 0; sp.y = CROP_BASE_Y; sp.alpha = .92; sp.tint = 0xdcebc8;
    if (sd > .5) sp.scale.x *= -1;
    applyCropTint(sp, cell, crop);
    view.addChild(sp);
    const ring = new PIXI.Graphics();
    ring.position.set(-29, 13); ring.scale.set(.8);
    view.addChild(ring);
    deps.onProgressRing(ring, cell);
    deps.onAnim({ sp, baseY: CROP_BASE_Y, phase: cell.col * 1.7 + cell.row, spark: null, glow: null });
  } else if (cell.stage === "resting") {
    const sp = makeSprite(crop.sprite, 44);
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
    const sp = makeSprite(crop.sprite, 58);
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
