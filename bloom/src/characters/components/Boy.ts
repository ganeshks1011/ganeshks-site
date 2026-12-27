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

// Boy sprite is 49x68px. Props stay child-sized: basket ~0.53
// boy-widths, held close to the hand; celebrate is a wide V with
// both hands above the hat (hat top y=-68), arms boy-proportioned.
export const BOY_SPRITE_WIDTH = 49;
export const BOY_SPRITE_HEIGHT = 68;
export const BASKET_OFFSET_X = 12;
export const BASKET_WIDTH = 26;
export const BASKET_HEIGHT = 18;
export const BASKET_RIM_Y = -22;
export const BASKET_BASE_Y = BASKET_RIM_Y + BASKET_HEIGHT;
export const BASKET_HANDLE_TOP_Y = -34;
export const FLY_CROP_WIDTH = 13.5; // -25% fruit, sits inside rim
export const FLY_CROP_DEFAULT_Y = -24;
export const CELEBRATE_HAND_SPAN = 54;
export const CELEBRATE_HAND_Y = -76; // above hat top (-68)
export const CELEBRATE_ARM_WIDTH = 4.4;
export const SLEEP_TILT_RAD = 0.18; // head/body slump tilt
export const SLEEP_Z_X = 24;
export const SLEEP_Z_Y = -62;

// Overlay palette sampled from the gardener sprite so pose overlays
// read as the same character, not stickers.
const HAIR = 0x2b1d16;
const SKIN = 0xf2c49b;
const JACKET = 0x3565b8;
const JACKET_DARK = 0x274e8f;
const BELT = 0x7a4a21;
const OUTLINE = 0x2b1d16;
const BOOT = 0x8a5a2a;
const TROUSER = 0x3d5a80;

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
  private strideBucket = -1;
  private poseElapsedMs = 0;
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
    this.poseElapsedMs = elapsedMs;
    const bucket = Math.floor(elapsedMs / 180);
    const walking = pose.startsWith("walk");
    if (pose !== this.pose || blink !== this.blinking
      || (walking && bucket !== this.strideBucket)) {
      this.pose = pose;
      this.blinking = blink;
      this.strideBucket = bucket;
      this.drawOverlay();
    }
    const hopPx = pose === "celebrate"
      ? celebrateHopPx(elapsedMs, reducedMotion) : 0;
    // Celebrate: whole body jumps (sprite + arms overlay together).
    // Sleep: body sits lower, slumped.
    this.sprite.position.y = pose === "sleep" ? 3 : -hopPx;
    this.overlay.position.y = pose === "sleep" ? 3 : -hopPx;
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
      squash: pose === "sleep" ? 0.92 : 1,
    };
  }

  private drawOverlay(): void {
    const g = this.overlay;
    g.clear();
    const fx = this.face;
    if (this.pose === "walk-north") this.drawBackView(g);
    else if (this.pose === "walk-south") this.drawFrontView(g);
    else if (this.pose === "walk") this.drawStride(g, fx);
    else if (this.pose === "celebrate") {
      this.drawCelebrateArms(g);
      this.drawSeparatedFeet(g);
    } else if (this.pose === "sleep") this.drawClosedEye(g, fx);
    if (this.blinking && this.pose !== "walk-north") {
      this.drawBlink(g, fx, this.pose === "walk-south");
    }
  }

  /** Stride phase -1..1 from pose elapsed; boots alternate lift. */
  private stridePhase(): number {
    return Math.sin(this.poseElapsedMs / 180 * Math.PI);
  }

  private drawBoot(g: PixiGraphics, x: number, lift: number,
    toeDir: number): void {
    const y = -lift;
    g.poly([x - 4, y - 7, x + 4, y - 7, x + 4 + toeDir * 3, y - 1,
      x + 4 + toeDir * 3, y, x - 4, y])
      .fill(BOOT).stroke({ width: 1.2, color: OUTLINE, alpha: .7 });
    g.moveTo(x - 4, y - 3.4).lineTo(x + 4 + toeDir * 2, y - 3.4)
      .stroke({ width: 1.4, color: 0x5f3a1a });
  }

  /** East/west stride: legs + boots separated along travel, nose/eye
   *  pointing the facing way. */
  private drawStride(g: PixiGraphics, fx: FaceDirection): void {
    const ph = this.stridePhase();
    const frontX = fx * (7 + ph * 6), backX = fx * (-7 + ph * 6);
    for (const [hipX, bootX, lift] of [
      [fx * 2, frontX, Math.max(0, ph) * 3],
      [fx * -6, backX, Math.max(0, -ph) * 3],
    ] as const) {
      g.moveTo(hipX, -16).lineTo(bootX, -7 - lift)
        .stroke({ width: 6, color: TROUSER, cap: "round" });
      g.moveTo(hipX, -16).lineTo(bootX, -7 - lift)
        .stroke({ width: 1.2, color: OUTLINE, alpha: .45 });
      this.drawBoot(g, bootX, lift, fx);
    }
    // Nose + eye read the direction at mobile size.
    g.poly([fx * 10, -45, fx * 14.5, -42.6, fx * 10, -40.8]).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    g.circle(fx * 8, -46.5, 1.9).fill(HAIR);
    g.circle(fx * 8.7, -47.2, .7).fill(0xffffff);
  }

  /** Back view: torso same width as the side sprite (x -13..7),
   *  shaded jacket back with seam/belt — no flat blue rectangle,
   *  no face, arms resting at sides, stride boots below. */
  private drawBackView(g: PixiGraphics): void {
    const ph = this.stridePhase();
    g.ellipse(-3, -47, 9, 7.5).fill(HAIR)
      .stroke({ width: 1.2, color: OUTLINE, alpha: .6 });
    g.roundRect(-6, -42, 6, 4, 2).fill(SKIN);
    // Jacket back, same torso width, tapered to waist, shaded.
    g.poly([-13, -38, 7, -38, 5, -15, -11, -15]).fill(JACKET)
      .stroke({ width: 1.4, color: OUTLINE, alpha: .65 });
    g.poly([-13, -38, -6, -38, -7, -15, -11, -15])
      .fill({ color: 0xffffff, alpha: .14 });
    g.poly([1, -38, 7, -38, 5, -15, 0, -15]).fill(JACKET_DARK);
    g.moveTo(-3, -38).lineTo(-3, -16)
      .stroke({ width: 1.4, color: JACKET_DARK });
    g.moveTo(-12, -33).lineTo(6, -33)
      .stroke({ width: 1.2, color: JACKET_DARK, alpha: .8 });
    for (const side of [-1, 1] as const) {
      const sx = side < 0 ? -13 : 7;
      g.moveTo(sx, -36).lineTo(sx + side * 2.5, -21)
        .stroke({ width: 5, color: JACKET, cap: "round" });
      g.moveTo(sx, -36).lineTo(sx + side * 2.5, -21)
        .stroke({ width: 1.1, color: OUTLINE, alpha: .5 });
      g.circle(sx + side * 2.5, -19, 2.6).fill(SKIN)
        .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    }
    g.moveTo(-11, -20).lineTo(5, -20).stroke({ width: 3.2, color: BELT });
    for (const [hipX, bootX, lift] of [
      [-8, -8 + ph * 3, Math.max(0, ph) * 3],
      [2, 2 - ph * 3, Math.max(0, -ph) * 3],
    ] as const) {
      g.moveTo(hipX, -15).lineTo(bootX, -7 - lift)
        .stroke({ width: 6, color: TROUSER, cap: "round" });
      this.drawBoot(g, bootX, lift, 0);
    }
  }

  /** Front view: two eyes, nose, smile, jacket placket/buttons —
   *  no white chest shape; arms at sides, stride boots. */
  private drawFrontView(g: PixiGraphics): void {
    const ph = this.stridePhase();
    g.circle(-7, -46.5, 1.9).fill(HAIR);
    g.circle(3, -46.5, 1.9).fill(HAIR);
    g.poly([-2.8, -44, -1.2, -44, -2, -42.2]).fill(SKIN);
    g.moveTo(-5, -40.4).lineTo(-2, -38.8).lineTo(1, -40.4)
      .stroke({ width: 1.5, color: HAIR, cap: "round" });
    // Jacket front over the profile: same torso width, placket.
    g.poly([-13, -37, 7, -37, 5, -15, -11, -15]).fill(JACKET)
      .stroke({ width: 1.4, color: OUTLINE, alpha: .65 });
    g.poly([-13, -37, -7, -37, -8, -15, -11, -15])
      .fill({ color: 0xffffff, alpha: .14 });
    g.moveTo(-3, -37).lineTo(-3, -16)
      .stroke({ width: 1.6, color: JACKET_DARK });
    for (const y of [-32, -27, -22]) g.circle(-3, y, 1.2).fill(BELT);
    g.moveTo(-11, -20).lineTo(5, -20).stroke({ width: 3.2, color: BELT });
    for (const side of [-1, 1] as const) {
      const sx = side < 0 ? -13 : 7;
      g.moveTo(sx, -35).lineTo(sx + side * 2.5, -21)
        .stroke({ width: 5, color: JACKET, cap: "round" });
      g.circle(sx + side * 2.5, -19, 2.6).fill(SKIN)
        .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    }
    for (const [hipX, bootX, lift] of [
      [-8, -8 - ph * 3, Math.max(0, -ph) * 3],
      [2, 2 + ph * 3, Math.max(0, ph) * 3],
    ] as const) {
      g.moveTo(hipX, -15).lineTo(bootX, -7 - lift)
        .stroke({ width: 6, color: TROUSER, cap: "round" });
      this.drawBoot(g, bootX, lift, 0);
    }
  }

  private drawBlink(g: PixiGraphics, fx: FaceDirection, front: boolean): void {
    const eyes = front ? [-7, 3] : [fx * 8];
    for (const ex of eyes) {
      g.roundRect(ex - 2.6, -48.4, 5.2, 4.4, 2).fill(SKIN);
      g.moveTo(ex - 2.2, -46).lineTo(ex + 2.2, -46)
        .stroke({ width: 1.6, color: HAIR });
    }
  }

  private drawClosedEye(g: PixiGraphics, fx: FaceDirection): void {
    g.roundRect(fx * 8 - 2.6, -48.4, 5.2, 4.4, 2).fill(SKIN);
    g.moveTo(fx * 5.8, -46).lineTo(fx * 10.2, -45.2)
      .stroke({ width: 1.6, color: HAIR });
    // Drooping hair fringe sells the head tilt.
    g.poly([fx * 2, -52, fx * 11, -51, fx * 9, -48.6, fx * 3, -49.4])
      .fill(HAIR);
  }

  private drawCelebrateArms(g: PixiGraphics): void {
    // Wide V: both hands above the hat, elbows bent, sleeves then
    // skin forearms, consistent outline. Span 54, hands y=-76.
    for (const side of [-1, 1] as const) {
      const shoulderX = side * 4 - 2, shoulderY = -36;
      const elbowX = side * 17 - 2, elbowY = -56;
      const handX = side * (CELEBRATE_HAND_SPAN / 2) - 2;
      const handY = CELEBRATE_HAND_Y;
      g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
        .stroke({ width: CELEBRATE_ARM_WIDTH + 1.6, color: OUTLINE,
          cap: "round", alpha: .55 });
      g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
        .stroke({ width: CELEBRATE_ARM_WIDTH, color: JACKET,
          cap: "round" });
      g.moveTo(elbowX, elbowY).lineTo(handX, handY)
        .stroke({ width: CELEBRATE_ARM_WIDTH - .8, color: SKIN,
          cap: "round" });
      g.circle(handX, handY, 3).fill(SKIN)
        .stroke({ width: 1.1, color: OUTLINE, alpha: .6 });
      for (const dx of [-2, 0, 2]) {
        g.moveTo(handX + dx, handY - 2.4)
          .lineTo(handX + dx * 1.5, handY - 5)
          .stroke({ width: 1.3, color: SKIN, cap: "round" });
      }
    }
  }

  /** Jump feet: legs + boots separated, toes out. */
  private drawSeparatedFeet(g: PixiGraphics): void {
    for (const side of [-1, 1] as const) {
      const hipX = side * 5 - 2, bootX = side * 12 - 2;
      g.moveTo(hipX, -15).lineTo(bootX, -6)
        .stroke({ width: 6, color: TROUSER, cap: "round" });
      this.drawBoot(g, bootX, 0, side);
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
    // One-hand packet 12x16 at waist, fingers gripping its edge;
    // other arm reaches down-forward in a planting gesture, seeds
    // falling from the open hand toward the soil.
    const px = fx * 11;
    g.moveTo(fx * 2, -35).lineTo(px - fx * 5, -30)
      .stroke({ width: 5, color: JACKET, cap: "round" });
    g.roundRect(px - 6, -38, 12, 16, 2).fill(0xf6e5bd)
      .stroke({ width: 1.6, color: 0x7a4a21 });
    g.rect(px - 6, -38, 12, 4.5).fill(0x7ba23f);
    g.circle(px, -29, 2.6).fill(0xe9b842);
    g.circle(px - 2.6, -25.5, 1.3).fill(0x60443a);
    g.circle(px + 2.6, -25.5, 1.3).fill(0x60443a);
    // Grip: hand + fingers wrapped over packet near edge.
    g.circle(px - fx * 5.5, -29, 3).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    for (const dy of [-3, 0, 3]) {
      g.moveTo(px - fx * 6.5, -29 + dy).lineTo(px - fx * 2.5, -29 + dy)
        .stroke({ width: 1.5, color: SKIN, cap: "round" });
    }
    // Planting gesture: sleeve down-forward, open hand, seed dots.
    const hx = fx * 20, hy = -14;
    g.moveTo(fx * 4, -33).lineTo(hx - fx * 3, hy - 4)
      .stroke({ width: 4.6, color: JACKET_DARK, cap: "round" });
    g.circle(hx, hy, 3).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    for (const dx of [-2.4, 0, 2.4]) {
      g.moveTo(hx + dx, hy + 2).lineTo(hx + dx * 1.4, hy + 5)
        .stroke({ width: 1.3, color: SKIN, cap: "round" });
    }
    for (let i = 0; i < 4; i++) {
      g.circle(hx + fx * (2 + i * 2.6), hy + 7 + i * 2.2, 1.2)
        .fill(0x60443a);
    }
  }

  private drawWaterStream(g: PixiGraphics, fx: FaceDirection): void {
    // Hand gripping the can handle (can art carries the can; this
    // sleeve + fingers tie it to the boy), stream leaning out from
    // the spout then falling, splash where it lands.
    g.moveTo(fx * 3, -35).lineTo(fx * 15, -37)
      .stroke({ width: 5, color: JACKET, cap: "round" });
    g.circle(fx * 16.5, -37.5, 3.1).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    for (const dx of [-2.4, 0, 2.4]) {
      g.moveTo(fx * 16.5 + dx, -40).lineTo(fx * 16.5 + dx, -35.6)
        .stroke({ width: 1.4, color: SKIN, cap: "round" });
    }
    if (!toolPoseAt("water", this.actionElapsedMs).streamVisible) return;
    this.streamDrawn = true;
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      // Lean: fast horizontal exit, then gravity takes over.
      const x = fx * (24 + t * 26 - t * t * 4);
      const y = -34 + t * t * 26;
      g.circle(x, y, 2.4 - t * 1.2)
        .fill({ color: i % 2 ? 0xd8f3ff : 0x7ec8e3,
          alpha: .98 - t * .25 });
    }
    g.ellipse(fx * 46, -7, 5, 1.8)
      .fill({ color: 0x7ec8e3, alpha: .55 });
    for (const dx of [-4, 0, 4]) {
      g.circle(fx * 46 + dx, -10 - Math.abs(dx) * -.4, 1.1)
        .fill({ color: 0xd8f3ff, alpha: .8 });
    }
  }

  private drawBasket(g: PixiGraphics, fx: FaceDirection): void {
    const bx = fx * BASKET_OFFSET_X;
    const rimHalf = BASKET_WIDTH / 2;
    const bodyTopHalf = rimHalf - 1;
    const bodyBaseHalf = rimHalf - 5;
    const rimY = BASKET_RIM_Y;
    const baseY = BASKET_BASE_Y;
    // Arm reaching to the handle; basket held close to the hand.
    g.moveTo(fx * 2, -34).lineTo(bx - fx * 2, BASKET_HANDLE_TOP_Y + 4)
      .stroke({ width: 5, color: JACKET, cap: "round" });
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
    g.ellipse(bx, rimY + 2.4, 9, 2.2).fill({ color: 0x4a2f14, alpha: .85 });
    // Hand gripping the handle apex, fingers wrapped over it.
    g.circle(bx, BASKET_HANDLE_TOP_Y + 3, 3.1).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    for (const dx of [-2.4, 0, 2.4]) {
      g.moveTo(bx + dx, BASKET_HANDLE_TOP_Y + .6)
        .lineTo(bx + dx, BASKET_HANDLE_TOP_Y + 5)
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
    this.overlay.clear();
    super.onDestroy();
  }
}

export function createBoyView(makeSprite: SpriteMaker): BoyView {
  return new BoyView(makeSprite);
}
