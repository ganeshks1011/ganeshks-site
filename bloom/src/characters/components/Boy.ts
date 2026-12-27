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

export type BoyToolKind = "plant" | "water" | "harvest" | null;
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
  /** Extra sprite rotation (sleep slump), radians. */
  tiltRad: number;
  /** Extra sprite squash factor (sleep slump). */
  squash: number;
}

// Boy sprite is 49x68px. Props stay child-sized against that
// silhouette: basket ~0.57 boy-widths wide and ~0.26 boy-heights
// tall; celebrate hands span ~0.73 boy-widths, below the hat brim.
export const BOY_SPRITE_WIDTH = 49;
export const BOY_SPRITE_HEIGHT = 68;
export const BASKET_OFFSET_X = 15;
export const BASKET_WIDTH = 28;
export const BASKET_HEIGHT = 18;
export const BASKET_RIM_Y = -22;
export const BASKET_BASE_Y = BASKET_RIM_Y + BASKET_HEIGHT;
export const BASKET_HANDLE_TOP_Y = -34;
export const FLY_CROP_WIDTH = 18;
export const FLY_CROP_DEFAULT_Y = -29;
export const CELEBRATE_HAND_SPAN = 36;
export const CELEBRATE_ARM_WIDTH = 4.4;
export const SLEEP_TILT_RAD = 0.12; // ~7 degrees, PR-036
export const SLEEP_Z_X = 24;
export const SLEEP_Z_Y = -62;

// Overlay palette sampled from the gardener sprite so pose overlays
// read as the same character, not stickers.
const HAIR = 0x2b1d16;
const SKIN = 0xf2c49b;
const JACKET = 0x3565b8;
const JACKET_DARK = 0x274e8f;
const BELT = 0x7a4a21;

type PixiGraphics = InstanceType<typeof PIXI.Graphics>;
type PixiSprite = InstanceType<typeof PIXI.Sprite>;
type PixiContainer = InstanceType<typeof PIXI.Container>;
type PixiText = InstanceType<typeof PIXI.Text>;

/**
 * Gardener boy view: shadow + sprite + pose overlay + tool layer,
 * composed inside `view` (never extends a Pixi class). Facing
 * applied once per surface: sprite flips via scale.x sign, tool and
 * overlay art drawn on the facing side; containers never flipped,
 * so no double-flip. Graphics are reused (clear/redraw); fly-crop
 * destroyed on replace.
 *
 * Two base variants share one canvas: gardener-empty (idle/walk/
 * sow/harvest/celebrate/sleep — empty hands) and gardener (can in
 * hand, water only). setTool swaps the texture, so the boy never
 * carries the can while seeding or harvesting. Pose overlays
 * (north back, south front, blink, celebrate arms, sleep) draw
 * over the side profile. Tool layer keyframed by toolPoseAt.
 */
export class BoyView extends CharacterViewBase {
  readonly sprite: PixiSprite;
  readonly shadow: PixiGraphics;
  readonly tool: PixiContainer;
  private readonly toolGraphics: PixiGraphics;
  private readonly overlay: PixiGraphics;
  private readonly sleepZ: PixiText;
  private readonly makeSprite: SpriteMaker;
  private currentToolKind: BoyToolKind = null;
  private cropKey: string | null = null;
  private flyCrop: PixiSprite | null = null;
  private pose: BoyPose = "idle";
  private blinking = false;
  private actionElapsedMs = 0;
  private streamDrawn = false;
  private readonly emptyTexture: PixiSprite["texture"];
  private readonly canTexture: PixiSprite["texture"];

  constructor(makeSprite: SpriteMaker) {
    const view = new PIXI.Container();
    view.label = "boy";
    super(view, undefined);
    this.makeSprite = makeSprite;
    this.shadow = new PIXI.Graphics();
    this.shadow.ellipse(0, 2, 20, 6).fill({ color: 0x1f2f29, alpha: .30 });
    this.sprite = makeSprite("gardener-empty", BOY_SPRITE_WIDTH);
    this.emptyTexture = this.sprite.texture;
    const canSprite = makeSprite("gardener", BOY_SPRITE_WIDTH);
    this.canTexture = canSprite.texture;
    destroyPixiView(canSprite);
    this.overlay = new PIXI.Graphics();
    this.overlay.label = "boyPoseOverlay";
    this.sleepZ = new PIXI.Text({
      text: "z z",
      style: { fontFamily: "system-ui", fontSize: 14, fontWeight: "700",
        fill: 0x264653 },
    });
    this.sleepZ.anchor.set(.5);
    this.sleepZ.position.set(SLEEP_Z_X, SLEEP_Z_Y);
    this.sleepZ.visible = false;
    this.tool = new PIXI.Container();
    this.toolGraphics = new PIXI.Graphics();
    this.tool.addChild(this.toolGraphics);
    view.addChild(this.shadow, this.sprite, this.overlay, this.sleepZ, this.tool);
  }

  /** True only while watering — can texture swapped in. */
  get carryingCan(): boolean {
    return this.sprite.texture === this.canTexture;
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

  private lastDrawnFace: FaceDirection | null = null;

  protected applyFace(face: FaceDirection): void {
    this.sprite.scale.x = Math.abs(this.sprite.scale.x)
      * facingScaleX(face, SPRITE_FACING.gardener);
    // Called every frame by the controller; redraw art only on flip.
    if (face === this.lastDrawnFace) return;
    this.lastDrawnFace = face;
    this.drawOverlay();
    if (this.currentToolKind) this.drawTool();
  }

  setTool(kind: BoyToolKind, face: number, cropKey?: string): void {
    if (this.destroyed) return;
    this.currentToolKind = kind;
    this.cropKey = cropKey ?? null;
    // Can only while watering; empty hands otherwise.
    this.sprite.texture = kind === "water"
      ? this.canTexture : this.emptyTexture;
    // Default to the contact frame so a static render (gallery
    // audit) shows the tool at its contact pose; the controller
    // immediately drives real elapsed time from 0 while acting.
    this.actionElapsedMs = kind ? BOY_ACTION_TIMING[kind].contactMs : 0;
    this.tool.position.set(0, 0);
    this.tool.rotation = 0;
    this.currentFace = normalizeFace(face);
    this.applyFace(this.currentFace);
    this.drawTool();
    this.applyToolPose();
  }

  /** Keyframe the tool layer for an acting beat (PR-036). */
  setActionProgress(elapsedMs: number): void {
    if (this.destroyed || !this.currentToolKind) return;
    this.actionElapsedMs = Math.max(0, elapsedMs);
    const pose = toolPoseAt(this.currentToolKind, this.actionElapsedMs);
    if (pose.streamVisible !== this.streamDrawn) this.drawTool();
    this.applyToolPose();
  }

  private applyToolPose(): void {
    if (!this.currentToolKind) return;
    const pose = toolPoseAt(this.currentToolKind, this.actionElapsedMs);
    this.tool.position.set(pose.packetShakeX, pose.packetLiftY);
    this.tool.rotation = this.face * pose.canTiltRad;
    if (this.flyCrop) {
      // Crop stays on the plant until pluck contact, then flies.
      this.flyCrop.visible = this.actionElapsedMs
        >= BOY_ACTION_TIMING.harvest.contactMs;
    }
  }

  /**
   * Pose for this frame. Blink runs in idle/walk/south views;
   * celebrate hops (shadow shrinks at apex); sleep slumps with a
   * rising "z z". Reduced motion keeps pose + contact information
   * with no hop/bob. Returns the frame for the controller to merge
   * with walk bob/tilt.
   */
  updatePose(
    pose: BoyPose,
    elapsedMs: number,
    nowMs: number,
    reducedMotion: boolean,
  ): BoyPoseFrame {
    const blink = (pose === "idle" || pose === "walk"
      || pose === "walk-south") && blinkAt(nowMs);
    if (pose !== this.pose || blink !== this.blinking) {
      this.pose = pose;
      this.blinking = blink;
      this.drawOverlay();
    }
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
    return {
      pose,
      blink,
      hopPx,
      tiltRad: pose === "sleep" ? SLEEP_TILT_RAD : 0,
      squash: pose === "sleep" ? 0.96 : 1,
    };
  }

  private drawOverlay(): void {
    const g = this.overlay;
    g.clear();
    const fx = this.face;
    if (this.pose === "walk-north") this.drawBackView(g, fx);
    else if (this.pose === "walk-south") this.drawFrontView(g, fx);
    else if (this.pose === "celebrate") this.drawCelebrateArms(g);
    else if (this.pose === "sleep") this.drawClosedEye(g, fx);
    if (this.blinking && this.pose !== "walk-north") {
      this.drawBlink(g, fx, this.pose === "walk-south");
    }
  }

  /** Back view: hair covers the face, jacket back covers the can. */
  private drawBackView(g: PixiGraphics, fx: FaceDirection): void {
    // Rounded hair mass under the hat, neck, tapered jacket back
    // and resting arms — a back silhouette, not cover blocks.
    g.ellipse(fx * 5, -48, 7.5, 6.5).fill(HAIR);
    g.roundRect(fx * 2, -43, 6, 5, 2).fill(SKIN);
    g.poly([fx * -4, -39, fx * 13, -39, fx * 11, -24,
      fx * 10, -15, fx * -2, -15, fx * -3, -24]).fill(JACKET);
    g.poly([fx * -4, -39, fx * 13, -39, fx * 12, -34, fx * -3, -34])
      .fill(JACKET_DARK);
    for (const side of [-1, 1] as const) {
      const sx = fx * 4 + side * 8;
      g.moveTo(sx, -36).lineTo(sx + side * 2, -22)
        .stroke({ width: 4.4, color: JACKET, cap: "round" });
      g.circle(sx + side * 2, -20, 2.4).fill(SKIN);
    }
    g.moveTo(fx * -4, -22).lineTo(fx * 12, -22)
      .stroke({ width: 3, color: BELT });
  }

  /** Front view: second eye, smile and collar over the profile. */
  private drawFrontView(g: PixiGraphics, fx: FaceDirection): void {
    g.circle(fx * 1, -46, 1.8).fill(HAIR);
    g.circle(fx * 9, -46, 1.8).fill(HAIR);
    g.moveTo(fx * 2, -40).lineTo(fx * 5, -38.4).lineTo(fx * 8, -40)
      .stroke({ width: 1.6, color: HAIR });
    g.poly([fx * -2, -36, fx * 12, -36, fx * 5, -28]).fill(0xf6e5bd);
  }

  private drawBlink(g: PixiGraphics, fx: FaceDirection, front: boolean): void {
    const eyes = front ? [fx * 1, fx * 9] : [fx * 7];
    for (const ex of eyes) {
      g.roundRect(ex - 2.6, -48.4, 5.2, 4.4, 2).fill(SKIN);
      g.moveTo(ex - 2.2, -46).lineTo(ex + 2.2, -46)
        .stroke({ width: 1.6, color: HAIR });
    }
  }

  private drawClosedEye(g: PixiGraphics, fx: FaceDirection): void {
    g.roundRect(fx * 7 - 2.6, -48.4, 5.2, 4.4, 2).fill(SKIN);
    g.moveTo(fx * 4.8, -46).lineTo(fx * 9.2, -45.2)
      .stroke({ width: 1.6, color: HAIR });
  }

  private drawCelebrateArms(g: PixiGraphics): void {
    // Two bent arms at body scale, drawn over the profile sprite:
    // shoulder -> elbow -> hand, sleeves then skin forearms.
    for (const side of [-1, 1] as const) {
      const shoulderX = side * 5, shoulderY = -35;
      const elbowX = side * 12, elbowY = side < 0 ? -42 : -44;
      const handX = side * (CELEBRATE_HAND_SPAN / 2);
      const handY = side < 0 ? -51 : -54;
      g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
        .stroke({ width: CELEBRATE_ARM_WIDTH + 1.8, color: HAIR,
          cap: "round", alpha: .55 });
      g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
        .stroke({ width: CELEBRATE_ARM_WIDTH, color: JACKET,
          cap: "round" });
      g.moveTo(elbowX, elbowY).lineTo(handX, handY)
        .stroke({ width: CELEBRATE_ARM_WIDTH - .6, color: SKIN,
          cap: "round" });
      g.circle(handX, handY, 2.8).fill(SKIN)
        .stroke({ width: 1, color: HAIR, alpha: .5 });
    }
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
    if (this.currentToolKind === "plant") this.drawSeedPacket(g, fx);
    else if (this.currentToolKind === "water") this.drawWaterStream(g, fx);
    else if (this.currentToolKind === "harvest") this.drawBasket(g, fx);
  }

  private drawSeedPacket(g: PixiGraphics, fx: FaceDirection): void {
    // One-hand packet: 12x16px against a 49x68 boy, held at waist.
    const px = fx * 11;
    g.roundRect(px - 6, -38, 12, 16, 2).fill(0xf6e5bd)
      .stroke({ width: 1.6, color: 0x7a4a21 });
    g.rect(px - 6, -38, 12, 4.5).fill(0x7ba23f);
    g.circle(px, -29, 2.6).fill(0xe9b842);
    g.circle(px - 2.6, -25.5, 1.3).fill(0x60443a);
    g.circle(px + 2.6, -25.5, 1.3).fill(0x60443a);
  }

  private drawWaterStream(g: PixiGraphics, fx: FaceDirection): void {
    if (!toolPoseAt("water", this.actionElapsedMs).streamVisible) return;
    this.streamDrawn = true;
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      g.circle(fx * (23 + t * 24), -33 + t * t * 22, 2.3 - t * 1.1)
        .fill({ color: i % 2 ? 0xd8f3ff : 0x7ec8e3,
          alpha: .98 - t * .25 });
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
    g.moveTo(bx - 11, rimY + 2)
      .quadraticCurveTo(bx, BASKET_HANDLE_TOP_Y - 4, bx + 11, rimY + 2)
      .stroke({ width: 3.4, color: 0x6e451f, cap: "round" });
    g.moveTo(bx - 11, rimY + 2)
      .quadraticCurveTo(bx, BASKET_HANDLE_TOP_Y - 4, bx + 11, rimY + 2)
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
    const rowYs = [rimY + 8, rimY + 13, rimY + 17];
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
    g.ellipse(bx, rimY + 2.4, 10, 2.2).fill({ color: 0x4a2f14, alpha: .85 });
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
    this.overlay.clear();
    super.onDestroy();
  }
}

export function createBoyView(makeSprite: SpriteMaker): BoyView {
  return new BoyView(makeSprite);
}
