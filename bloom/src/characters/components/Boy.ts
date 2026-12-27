import { CharacterViewBase, normalizeFace } from "../../core/base";
import type { FaceDirection } from "../../core/base";
import { destroyPixiView } from "../../core/pixiDestroy";
import { PIXI } from "../../garden/pixi";
import type { SpriteMaker } from "../../garden/components/SpriteFactory";
import { CROPS } from "../../plants/catalog";
import { SPRITE_FACING, facingScaleX } from "../facing";

export type BoyToolKind = "plant" | "water" | "harvest" | null;
export type { FaceDirection };
export { normalizeFace };

export interface BoyToolState {
  kind: BoyToolKind;
  face: FaceDirection;
  cropKey: string | null;
  flyCrop: InstanceType<typeof PIXI.Sprite> | null;
}

export const BASKET_OFFSET_X = 18;
export const FLY_CROP_DEFAULT_Y = -36;

type PixiGraphics = InstanceType<typeof PIXI.Graphics>;
type PixiSprite = InstanceType<typeof PIXI.Sprite>;
type PixiContainer = InstanceType<typeof PIXI.Container>;

/**
 * Gardener boy view: shadow + sprite + tool layer, composed inside
 * `view` (never extends a Pixi class). Facing applied once per
 * surface: sprite flips via scale.x sign, tool art drawn on the
 * facing side; tool container never flipped, so no double-flip.
 * One Graphics reused (clear/redraw); fly-crop destroyed on replace.
 */
export class BoyView extends CharacterViewBase {
  readonly sprite: PixiSprite;
  readonly shadow: PixiGraphics;
  readonly tool: PixiContainer;
  private readonly toolGraphics: PixiGraphics;
  private readonly makeSprite: SpriteMaker;
  private currentToolKind: BoyToolKind = null;
  private cropKey: string | null = null;
  private flyCrop: PixiSprite | null = null;

  constructor(makeSprite: SpriteMaker) {
    const view = new PIXI.Container();
    view.label = "boy";
    super(view, undefined);
    this.makeSprite = makeSprite;
    this.shadow = new PIXI.Graphics();
    this.shadow.ellipse(0, 2, 20, 6).fill({ color: 0x1f2f29, alpha: .30 });
    this.sprite = makeSprite("gardener", 49);
    this.tool = new PIXI.Container();
    this.toolGraphics = new PIXI.Graphics();
    this.tool.addChild(this.toolGraphics);
    view.addChild(this.shadow, this.sprite, this.tool);
  }

  get toolKind(): BoyToolKind {
    return this.currentToolKind;
  }

  getTool(): BoyToolState {
    return {
      kind: this.currentToolKind,
      face: this.face,
      cropKey: this.cropKey,
      flyCrop: this.flyCrop,
    };
  }

  protected applyFace(face: FaceDirection): void {
    this.sprite.scale.x = Math.abs(this.sprite.scale.x)
      * facingScaleX(face, SPRITE_FACING.gardener);
    if (this.currentToolKind) this.drawTool();
  }

  setTool(kind: BoyToolKind, face: number, cropKey?: string): void {
    if (this.destroyed) return;
    this.currentToolKind = kind;
    this.cropKey = cropKey ?? null;
    this.currentFace = normalizeFace(face);
    this.applyFace(this.currentFace);
    if (!kind) this.drawTool();
  }

  private clearFlyCrop(): void {
    if (this.flyCrop) destroyPixiView(this.flyCrop);
    this.flyCrop = null;
  }

  private drawTool(): void {
    const g = this.toolGraphics;
    g.clear();
    this.clearFlyCrop();
    const fx = this.face;
    if (this.currentToolKind === "plant") this.drawSeedPacket(g, fx);
    else if (this.currentToolKind === "water") this.drawWaterStream(g, fx);
    else if (this.currentToolKind === "harvest") this.drawBasket(g, fx);
  }

  private drawSeedPacket(g: PixiGraphics, fx: FaceDirection): void {
    const px = fx * 14;
    g.roundRect(px - 9, -46, 18, 24, 3).fill(0xf6e5bd)
      .stroke({ width: 2, color: 0x7a4a21 });
    g.rect(px - 9, -46, 18, 7).fill(0x7ba23f);
    g.circle(px, -31, 4).fill(0xe9b842);
    g.circle(px - 4, -27, 2).fill(0x60443a);
    g.circle(px + 4, -27, 2).fill(0x60443a);
  }

  private drawWaterStream(g: PixiGraphics, fx: FaceDirection): void {
    for (let i = 0; i < 5; i++) {
      const t = i / 4;
      g.circle(fx * (24 + t * 26), -34 + t * 22 + Math.sin(t * 9) * 2, 2.6 - t)
        .fill({ color: 0x7ec8e3, alpha: .95 - t * .3 });
    }
  }

  private drawBasket(g: PixiGraphics, fx: FaceDirection): void {
    const bx = fx * BASKET_OFFSET_X;
    g.poly([bx - 23, -24, bx + 23, -24, bx + 16, 4, bx - 16, 4])
      .fill(0xb5814a).stroke({ width: 2, color: 0x7a4a21 });
    g.moveTo(bx - 15, -10).lineTo(bx + 15, -10)
      .stroke({ width: 2, color: 0x8a5a2a });
    g.moveTo(bx - 13, -4).lineTo(bx + 13, -4)
      .stroke({ width: 2, color: 0x8a5a2a });
    g.moveTo(bx - 6, -16).lineTo(bx - 4, 2)
      .moveTo(bx + 6, -16).lineTo(bx + 4, 2)
      .stroke({ width: 2, color: 0x8a5a2a });
    if (this.cropKey && CROPS[this.cropKey]) {
      this.flyCrop = this.makeSprite(CROPS[this.cropKey].sprite, 38);
      this.flyCrop.label = "flyCrop";
      // Rest above the basket until the controller animates flight.
      this.flyCrop.position.set(bx, FLY_CROP_DEFAULT_Y);
      this.tool.addChild(this.flyCrop);
    }
  }

  protected onDestroy(): void {
    this.clearFlyCrop();
    this.toolGraphics.clear();
    super.onDestroy();
  }
}

export function createBoyView(makeSprite: SpriteMaker): BoyView {
  return new BoyView(makeSprite);
}
