import { CharacterViewBase, normalizeFace } from "../../core/base";
import type { FaceDirection } from "../../core/base";
import { destroyPixiView } from "../../core/pixiDestroy";
import { PIXI } from "../../garden/pixi";
import type { SpriteMaker } from "../../garden/components/SpriteFactory";
import { CROPS } from "../../plants/catalog";
import {
  BOY_ACTION_TIMING, blinkAt, celebrateHopPx, sleepZAt, toolPoseAt,
} from "../boyAction";
import type { BoyPose } from "../boyAction";
import { SPRITE_FACING, facingScaleX } from "../facing";

export type BoyToolKind = "plant" | "water" | "harvest" | "dig" | null;
export type { BoyPose, FaceDirection };
export { normalizeFace };

export interface BoyToolState {
  kind: BoyToolKind;
  face: FaceDirection;
  cropKey: string | null;
  flyCrop: InstanceType<typeof PIXI.Sprite> | null;
}

export interface BoyPoseFrame {
  pose: BoyPose;
  blink: boolean;
  hopPx: number;
  /** Kept for controller compatibility; sprite carries the slump. */
  tiltRad: number;
  squash: number;
}

// Boy sprite canvas 160x223 shown 49px wide (~68px tall). Every
// state is a whole clean sprite variant (scripts/
// generate-boy-sprites.py): idle/walk/walk2/north/north2/south/
// south2/sow/celebrate/sleep + blink frames, same hat, diagonal-
// wrap tunic, palette, outline and feet baseline. Water
// (gardener, can in hand) and harvest base (gardener-empty) are
// the reference sprites. No pose is a flat overlay on another.
export const BOY_SPRITE_WIDTH = 49;
export const BOY_SPRITE_HEIGHT = 68;
export const BASKET_OFFSET_X = 9;
export const BASKET_WIDTH = 20;
export const BASKET_HEIGHT = 14;
export const BASKET_RIM_Y = -24;
export const BASKET_BASE_Y = BASKET_RIM_Y + BASKET_HEIGHT;
export const BASKET_HANDLE_TOP_Y = -35;
export const FLY_CROP_WIDTH = 11.5;
export const FLY_CROP_DEFAULT_Y = -26;
// Celebrate sprite hands: raw x 31..127, y 34 on the 160x223
// canvas => ~30px span, ~51px above the feet at display size.
export const CELEBRATE_HAND_SPAN = 35;
export const CELEBRATE_HAND_Y = -51;
export const CELEBRATE_ARM_WIDTH = 5.6;
export const SLEEP_TILT_RAD = 0;
export const SLEEP_Z_X = 24;
export const SLEEP_Z_Y = -62;

const SKIN = 0xf2c49b;
const JACKET = 0x3565b8;
const OUTLINE = 0x2b1d16;

export const BOY_SPRITE_VARIANTS = [
  "gardener", "gardener-empty", "gardener-idle", "gardener-idle-blink",
  "gardener-walk", "gardener-walk-blink", "gardener-walk2",
  "gardener-walk2-blink", "gardener-north", "gardener-north2",
  "gardener-south", "gardener-south-blink", "gardener-south2",
  "gardener-south2-blink", "gardener-sow", "gardener-celebrate",
  "gardener-sleep",
] as const;
export type BoySpriteVariant = typeof BOY_SPRITE_VARIANTS[number];

type PixiGraphics = InstanceType<typeof PIXI.Graphics>;
type PixiSprite = InstanceType<typeof PIXI.Sprite>;
type PixiContainer = InstanceType<typeof PIXI.Container>;
type PixiText = InstanceType<typeof PIXI.Text>;

/**
 * Gardener boy view: shadow + one whole sprite variant + tool
 * layer (seed dots / water stream / harvest basket), composed
 * inside `view`. Facing flips the sprite once; containers never
 * flip. The can exists only in the water sprite, so he never
 * carries it while seeding or harvesting.
 */
export class BoyView extends CharacterViewBase {
  readonly sprite: PixiSprite;
  readonly shadow: PixiGraphics;
  readonly tool: PixiContainer;
  private readonly toolGraphics: PixiGraphics;
  private readonly sleepZ: PixiText;
  private readonly makeSprite: SpriteMaker;
  private readonly textures: Record<BoySpriteVariant, PixiSprite["texture"]>;
  private currentToolKind: BoyToolKind = null;
  private cropKey: string | null = null;
  private flyCrop: PixiSprite | null = null;
  private pose: BoyPose = "idle";
  private blinking = false;
  private strideBucket = 0;
  private actionElapsedMs = 0;
  private streamDrawn = false;
  private variant: BoySpriteVariant = "gardener-idle";

  constructor(makeSprite: SpriteMaker) {
    const view = new PIXI.Container();
    view.label = "boy";
    super(view, undefined);
    this.makeSprite = makeSprite;
    this.shadow = new PIXI.Graphics();
    this.shadow.ellipse(0, 2, 20, 6).fill({ color: 0x1f2f29, alpha: .30 });
    this.sprite = makeSprite("gardener-idle", BOY_SPRITE_WIDTH);
    this.textures = {} as Record<BoySpriteVariant, PixiSprite["texture"]>;
    for (const name of BOY_SPRITE_VARIANTS) {
      if (name === "gardener-idle") {
        this.textures[name] = this.sprite.texture;
      } else {
        const probe = makeSprite(name, BOY_SPRITE_WIDTH);
        this.textures[name] = probe.texture;
        destroyPixiView(probe);
      }
    }
    this.sleepZ = new PIXI.Text({
      text: "z Z",
      style: { fontFamily: "system-ui", fontSize: 15, fontWeight: "700",
        fill: 0xf5f0d6, stroke: { color: 0x2b1d16, width: 2 } },
    });
    this.sleepZ.anchor.set(.5);
    this.sleepZ.position.set(SLEEP_Z_X, SLEEP_Z_Y);
    this.sleepZ.visible = false;
    this.tool = new PIXI.Container();
    this.toolGraphics = new PIXI.Graphics();
    this.tool.addChild(this.toolGraphics);
    view.addChild(this.shadow, this.sprite, this.sleepZ, this.tool);
  }

  /** True only while watering — can sprite swapped in. */
  get carryingCan(): boolean {
    return this.variant === "gardener";
  }

  get spriteVariant(): BoySpriteVariant {
    return this.variant;
  }

  get toolKind(): BoyToolKind {
    return this.currentToolKind;
  }

  get currentPose(): BoyPose {
    return this.pose;
  }

  get isBlinking(): boolean {
    return this.blinking;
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

  /** Whole-sprite variant for the current tool/pose/blink/stride. */
  private variantForState(): BoySpriteVariant {
    if (this.currentToolKind === "water") return "gardener";
    if (this.currentToolKind === "harvest") return "gardener-empty";
    if (this.currentToolKind === "plant") return "gardener-sow";
    // Dig reuses the sow arms-forward sprite; the trowel layer
    // carries the action (PR-182, sow-arm timing family).
    if (this.currentToolKind === "dig") return "gardener-sow";
    const phase2 = this.strideBucket % 2 === 1;
    switch (this.pose) {
      case "walk":
        return phase2
          ? (this.blinking ? "gardener-walk2-blink" : "gardener-walk2")
          : (this.blinking ? "gardener-walk-blink" : "gardener-walk");
      case "walk-north":
        return phase2 ? "gardener-north2" : "gardener-north";
      case "walk-south":
        return phase2
          ? (this.blinking ? "gardener-south2-blink" : "gardener-south2")
          : (this.blinking ? "gardener-south-blink" : "gardener-south");
      case "celebrate": return "gardener-celebrate";
      case "sleep": return "gardener-sleep";
      default:
        return this.blinking ? "gardener-idle-blink" : "gardener-idle";
    }
  }

  private refreshVariant(): void {
    const next = this.variantForState();
    if (next === this.variant) return;
    this.variant = next;
    this.sprite.texture = this.textures[next];
    this.sprite.label = next;
  }

  setTool(kind: BoyToolKind, face: number, cropKey?: string): void {
    if (this.destroyed) return;
    this.currentToolKind = kind;
    this.cropKey = cropKey ?? null;
    this.actionElapsedMs = kind ? BOY_ACTION_TIMING[kind].contactMs : 0;
    this.tool.position.set(0, 0);
    this.tool.rotation = 0;
    this.currentFace = normalizeFace(face);
    this.refreshVariant();
    this.applyFace(this.currentFace);
    this.drawTool();
    this.applyToolPose();
  }

  setActionProgress(elapsedMs: number): void {
    if (this.destroyed || !this.currentToolKind) return;
    this.actionElapsedMs = Math.max(0, elapsedMs);
    const pose = toolPoseAt(this.currentToolKind, this.actionElapsedMs);
    if (pose.streamVisible !== this.streamDrawn) this.drawTool();
    // Dig soil clumps change per beat; redraw on 90ms buckets.
    if (this.currentToolKind === "dig"
      && Math.floor(this.actionElapsedMs / 90)
        !== Math.floor((this.actionElapsedMs - 16) / 90)) {
      this.drawTool();
    }
    this.applyToolPose();
  }

  private applyToolPose(): void {
    if (!this.currentToolKind) return;
    const pose = toolPoseAt(this.currentToolKind, this.actionElapsedMs);
    this.tool.position.set(pose.packetShakeX,
      pose.packetLiftY + pose.trowelLiftY);
    this.tool.rotation = this.face
      * (pose.canTiltRad + pose.trowelTiltRad);
    if (this.flyCrop) {
      this.flyCrop.visible = this.actionElapsedMs
        >= BOY_ACTION_TIMING.harvest.contactMs;
    }
  }

  updatePose(
    pose: BoyPose,
    elapsedMs: number,
    nowMs: number,
    reducedMotion: boolean,
  ): BoyPoseFrame {
    this.blinking = (pose === "idle" || pose === "walk"
      || pose === "walk-south") && blinkAt(nowMs);
    this.pose = pose;
    this.strideBucket = Math.floor(elapsedMs / 180);
    this.refreshVariant();
    const hopPx = pose === "celebrate"
      ? celebrateHopPx(elapsedMs, reducedMotion) : 0;
    this.sprite.position.y = -hopPx;
    const shadowScale = 1 - hopPx / 16 * 0.2;
    this.shadow.scale.set(shadowScale, shadowScale);
    if (pose === "sleep") {
      const z = sleepZAt(elapsedMs, reducedMotion);
      this.sleepZ.visible = true;
      this.sleepZ.position.set(SLEEP_Z_X, SLEEP_Z_Y - z.risePx);
      this.sleepZ.alpha = z.alpha;
    } else {
      this.sleepZ.visible = false;
    }
    return { pose, blink: this.blinking, hopPx, tiltRad: 0, squash: 1 };
  }

  private clearFlyCrop(): void {
    if (this.flyCrop) destroyPixiView(this.flyCrop);
    this.flyCrop = null;
  }

  private drawTool(): void {
    const g = this.toolGraphics;
    g.clear();
    this.clearFlyCrop();
    this.streamDrawn = false;
    const fx = this.face;
    if (this.currentToolKind === "plant") this.drawSeedDots(g, fx);
    else if (this.currentToolKind === "water") this.drawWaterStream(g, fx);
    else if (this.currentToolKind === "harvest") this.drawBasket(g, fx);
    else if (this.currentToolKind === "dig") this.drawTrowel(g, fx);
  }

  /** Sow sprite carries packet + arms; only falling seeds animate. */
  private drawSeedDots(g: PixiGraphics, fx: FaceDirection): void {
    const hx = fx * 3, hy = -12;
    for (let i = 0; i < 5; i++) {
      g.circle(hx + fx * (2 + i * 2.4 - i * i * .35), hy + i * i * 1.15, 1.25)
        .fill(0x60443a);
    }
  }

  /** Water sprite carries can + gripping arm; stream animates. */
  private drawWaterStream(g: PixiGraphics, fx: FaceDirection): void {
    if (!toolPoseAt("water", this.actionElapsedMs).streamVisible) return;
    this.streamDrawn = true;
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      const x = fx * (22 + t * 24 - t * t * 2);
      const y = -33 + t * t * 25;
      g.circle(x, y, 2.4 - t * 1.2)
        .fill({ color: i % 2 ? 0xd8f3ff : 0x7ec8e3,
          alpha: .98 - t * .25 });
    }
    g.ellipse(fx * 44, -7, 5, 1.8)
      .fill({ color: 0x7ec8e3, alpha: .55 });
    for (const dx of [-4, 0, 4]) {
      g.circle(fx * 44 + dx, -10 - Math.abs(dx) * -.4, 1.1)
        .fill({ color: 0xd8f3ff, alpha: .8 });
    }
  }

  /** One boy-proportioned arm: rounded shoulder cap, tapered blue
   *  sleeve to the elbow, skin forearm, hand with finger separations.
   *  Shared by every pose so arm thickness never drifts. */
  private drawArm(g: PixiGraphics, shoulderX: number, shoulderY: number,
    elbowX: number, elbowY: number, handX: number, handY: number,
    sleeveWidth = 5.6): void {
    g.circle(shoulderX, shoulderY, sleeveWidth * .62).fill(JACKET)
      .stroke({ width: 1.1, color: OUTLINE, alpha: .5 });
    g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
      .stroke({ width: sleeveWidth + 1.5, color: OUTLINE,
        cap: "round", alpha: .5 });
    g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
      .stroke({ width: sleeveWidth, color: JACKET, cap: "round" });
    g.moveTo(shoulderX, shoulderY - 1).lineTo(elbowX, elbowY - 1)
      .stroke({ width: 1.4, color: 0x6f9be0, cap: "round", alpha: .8 });
    g.moveTo(elbowX, elbowY).lineTo(handX, handY)
      .stroke({ width: sleeveWidth - 1.1, color: SKIN, cap: "round" });
    g.circle(handX, handY, 3.2).fill(SKIN)
      .stroke({ width: 1.1, color: OUTLINE, alpha: .6 });
    for (const dx of [-1.8, 0, 1.8]) {
      g.moveTo(handX + dx, handY + 2.2)
        .lineTo(handX + dx * 1.25, handY + 4.4)
        .stroke({ width: 1.25, color: SKIN, cap: "round" });
    }
  }

  /** Hand trowel for the dig (PR-182): short forearm, small fist
   *  with the wooden handle entering and exiting it, wide short
   *  blade angled down to the mound, soil clods on the ground at
   *  the tip after contact. Both facings. */
  private drawTrowel(g: PixiGraphics, fx: FaceDirection): void {
    const hx = fx * 9, hy = -16;
    const tipX = fx * 21, tipY = 6;
    this.drawArm(g, fx * 1, -35, fx * 5, -26, hx, hy);
    // Handle through the fist: pommel behind, neck ahead.
    g.moveTo(hx - fx * 5, hy - 6).lineTo(hx + fx * 5, hy + 4)
      .stroke({ width: 5.4, color: 0x8a5a2a, cap: "round" });
    g.moveTo(hx - fx * 5, hy - 6).lineTo(hx + fx * 5, hy + 4)
      .stroke({ width: 2.2, color: 0xc79a5b, cap: "round" });
    g.circle(hx - fx * 5.5, hy - 6.5, 2.6).fill(0x6e451f);
    // Neck + wide pointed blade toward the mound.
    g.moveTo(hx + fx * 5, hy + 4).lineTo(fx * 16, -7)
      .stroke({ width: 3.2, color: 0x6e7a80, cap: "round" });
    g.poly([
      fx * 14, -10, fx * 19, -7, tipX, tipY, fx * 15, 3, fx * 12, -4,
    ]).fill(0x9fb2ba).stroke({ width: 1.5, color: 0x4a565c });
    g.poly([fx * 16, 0, tipX, tipY, fx * 15, 3])
      .fill({ color: 0x7a5638, alpha: .85 });
    g.poly([fx * 13, -10, fx * 19, -8, tipX, tipY, fx * 15, -3])
      .fill({ color: 0xe8f0f2, alpha: .8 });
    // Two small clods kicked onto the ground at the tip.
    if (this.actionElapsedMs >= BOY_ACTION_TIMING.dig.contactMs) {
      for (const [dx, dy, r] of [[25, 5, 2.2], [20, 7, 1.7]] as const) {
        g.circle(fx * dx, dy, r).fill(0x7a5638)
          .stroke({ width: .9, color: 0x4a3423, alpha: .6 });
      }
    }
    // Small fist wrapped over the grip, handle visible both sides.
    g.circle(hx, hy, 2.9).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    for (const dx of [-1.8, 0, 1.8]) {
      g.moveTo(hx + dx, hy - 2.2).lineTo(hx + dx, hy + 2.2)
        .stroke({ width: 1.2, color: SKIN, cap: "round" });
    }
  }

  private drawBasket(g: PixiGraphics, fx: FaceDirection): void {
    const bx = fx * BASKET_OFFSET_X;
    const rimHalf = BASKET_WIDTH / 2;
    const bodyTopHalf = rimHalf - 1;
    const bodyBaseHalf = rimHalf - 5;
    const rimY = BASKET_RIM_Y;
    const baseY = BASKET_BASE_Y;
    // Handle behind the rim, apex at hand height, not chest height.
    g.moveTo(bx - 10, rimY + 2)
      .quadraticCurveTo(bx, BASKET_HANDLE_TOP_Y - 4, bx + 10, rimY + 2)
      .stroke({ width: 3.4, color: 0x6e451f, cap: "round" });
    g.moveTo(bx - 10, rimY + 2)
      .quadraticCurveTo(bx, BASKET_HANDLE_TOP_Y - 4, bx + 10, rimY + 2)
      .stroke({ width: 1.6, color: 0xc79a5b, cap: "round" });
    for (let i = -1; i <= 1; i++) {
      const hx = bx + i * 4, hy = BASKET_HANDLE_TOP_Y + 3 + Math.abs(i);
      g.moveTo(hx - 1.4, hy + 2).lineTo(hx + 1.4, hy - 2)
        .stroke({ width: 1.2, color: 0x7a4a21 });
    }
    // Tapered woven body, light on the boy side, shade opposite.
    g.poly([bx - bodyTopHalf, rimY + 3, bx + bodyTopHalf, rimY + 3,
      bx + bodyBaseHalf, baseY, bx - bodyBaseHalf, baseY])
      .fill(0xb5814a).stroke({ width: 1.6, color: 0x5f3a1a });
    g.poly([bx - bodyTopHalf, rimY + 3, bx - 2, rimY + 3,
      bx - 3, baseY, bx - bodyBaseHalf, baseY])
      .fill({ color: 0xd9ab6d, alpha: .5 });
    g.poly([bx + 6, rimY + 3, bx + bodyTopHalf, rimY + 3,
      bx + bodyBaseHalf, baseY, bx + 5, baseY])
      .fill({ color: 0x7a4a21, alpha: .34 });
    // Three woven rows keep the texture readable at this size.
    const rowYs = [rimY + 6, rimY + 10, rimY + 13];
    rowYs.forEach((y, row) => {
      const half = bodyTopHalf - 1 - row * 1.4;
      for (let s = -2; s < 2; s++) {
        const x0 = bx + s * (half / 2) + (row % 2 ? 2 : 0);
        const x1 = Math.min(bx + half, x0 + half / 2 - 1.2);
        if (x1 <= bx - half) continue;
        g.moveTo(Math.max(bx - half, x0), y).lineTo(x1, y)
          .stroke({ width: 2.4,
            color: (s + row) % 2 ? 0x8a5a2a : 0xd9ab6d, cap: "round" });
      }
    });
    for (let s = -2; s <= 2; s++) {
      g.moveTo(bx + s * 5.2, rimY + 4).lineTo(bx + s * 3.8, baseY - 1)
        .stroke({ width: 1.6,
          color: s % 2 ? 0x9c6b34 : 0x6e451f, alpha: .9 });
    }
    // Wrapped rim, top highlight, dark opening.
    g.roundRect(bx - rimHalf, rimY, BASKET_WIDTH, 6, 3).fill(0x9c6b34)
      .stroke({ width: 1.6, color: 0x5f3a1a });
    g.roundRect(bx - rimHalf, rimY, BASKET_WIDTH, 2.4, 1.5).fill(0xe0b878);
    for (let s = -2; s <= 2; s++) {
      g.moveTo(bx + s * 5.4 - 1.4, rimY + 5.4)
        .lineTo(bx + s * 5.4 + 1.4, rimY + .6)
        .stroke({ width: 1.2, color: 0x6e451f });
    }
    g.ellipse(bx, rimY + 2.4, 9, 2.2).fill({ color: 0x4a2f14, alpha: .85 });
    // Harvested fruit mounded in the rim: shaded spheres, leaf
    // shapes, specular dots — texture, not a flat blob.
    for (const [dx, dy, r, color] of [
      [-6.5, -1.5, 3.4, 0xd94f3d], [-2, -3.4, 3.8, 0xe9a13b],
      [2.8, -3, 3.6, 0xc93b4a], [7, -1.2, 3.2, 0x7ba23f],
      [.4, -.6, 3.4, 0xe4572e],
    ] as const) {
      g.circle(bx + dx, rimY + dy, r).fill(color)
        .stroke({ width: 1, color: OUTLINE, alpha: .45 });
      g.circle(bx + dx - r * .35, rimY + dy - r * .4, r * .28)
        .fill({ color: 0xffffff, alpha: .75 });
    }
    for (const dx of [-4, 3.5]) {
      g.poly([bx + dx, rimY - 5.4, bx + dx + 4.6, rimY - 7.4,
        bx + dx + 1.6, rimY - 3.6]).fill(0x5d8a3c)
        .stroke({ width: .9, color: OUTLINE, alpha: .4 });
    }
    // Hand gripping the handle apex, fingers wrapped over it.
    g.circle(bx, BASKET_HANDLE_TOP_Y + 3, 3.7).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    for (const dx of [-2.4, 0, 2.4]) {
      g.moveTo(bx + dx, BASKET_HANDLE_TOP_Y + .8)
        .lineTo(bx + dx, BASKET_HANDLE_TOP_Y + 4.2)
        .stroke({ width: 1.4, color: SKIN, cap: "round" });
    }
    g.moveTo(bx - bodyBaseHalf, baseY).lineTo(bx + bodyBaseHalf, baseY)
      .stroke({ width: 1.8, color: 0x5f3a1a });
    if (this.cropKey && CROPS[this.cropKey]) {
      this.flyCrop = this.makeSprite(CROPS[this.cropKey].sprite, FLY_CROP_WIDTH);
      this.flyCrop.label = "flyCrop";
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
