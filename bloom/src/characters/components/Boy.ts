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
// boy-widths, held close to the hand; celebrate arms total ~34px
// (half boy height), hands beside the hat, never rod-length.
export const BOY_SPRITE_WIDTH = 49;
export const BOY_SPRITE_HEIGHT = 68;
export const BASKET_OFFSET_X = 10;
export const BASKET_WIDTH = 24;
export const BASKET_HEIGHT = 17;
export const BASKET_RIM_Y = -20; // grounded 2px lower, base at feet
export const BASKET_BASE_Y = BASKET_RIM_Y + BASKET_HEIGHT;
export const BASKET_HANDLE_TOP_Y = -32;
export const FLY_CROP_WIDTH = 13.5; // -25% fruit, sits inside rim
export const FLY_CROP_DEFAULT_Y = -22;
export const CELEBRATE_HAND_SPAN = 36;
export const CELEBRATE_HAND_Y = -62; // beside hat, arm ~34px total
export const CELEBRATE_ARM_WIDTH = 5.4;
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
      style: { fontFamily: "system-ui", fontSize: 15, fontWeight: "700",
        fill: 0x1d3557, stroke: { color: 0xf4f1de, width: 3 } },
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
    } else if (this.pose === "sleep") this.drawSleep(g, fx);
    else if (this.pose === "idle") this.drawIdle(g, fx);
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

  /** Straw brim: underside shade + leading-edge highlight so the
   *  hat reads as worn (face in its shadow), not pasted on. */
  private drawBrim(g: PixiGraphics, fx: FaceDirection, droop = 0): void {
    g.ellipse(fx * 1, -50.5 + droop, 14.5, 2.8)
      .fill({ color: 0x8a5a2a, alpha: .18 });
    g.moveTo(fx * -15, -52 + droop).quadraticCurveTo(fx * 2, -49 + droop,
      fx * 15, -52.5 + droop)
      .stroke({ width: 1.7, color: 0xe9c46a, cap: "round", alpha: .9 });
    for (const t of [-.55, -.2, .18, .55]) {
      g.moveTo(fx * (2 + t * 6), -57 + droop)
        .lineTo(fx * (2 + t * 17), -52 + droop)
        .stroke({ width: 1, color: 0xb5814a, alpha: .65 });
    }
  }

  /** Idle: face readable under the brim, resting arm at his side. */
  private drawIdle(g: PixiGraphics, fx: FaceDirection): void {
    this.drawArm(g, fx * -1, -35, fx * -4, -25, fx * -3, -17.5);
    g.poly([fx * 4, -48, fx * 9, -46.6, fx * 11.6, -43.8,
      fx * 9.4, -41, fx * 4, -40.6]).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .4 });
    g.circle(fx * 7.4, -46.4, 1.8).fill(HAIR);
    g.circle(fx * 8, -47.1, .65).fill(0xffffff);
    g.circle(fx * 5.6, -42.6, 1.7).fill({ color: 0xe89a7a, alpha: .5 });
    g.moveTo(fx * 8.4, -41.4).lineTo(fx * 10.8, -41)
      .stroke({ width: 1.2, color: HAIR, cap: "round" });
    this.drawBrim(g, fx);
  }

  /** Sleep silhouette: slumped shoulders, limp arm, drooping brim,
   *  knees together — distinct from idle at a glance. */
  private drawSleep(g: PixiGraphics, fx: FaceDirection): void {
    g.poly([fx * -12, -34, fx * 6, -36, fx * 7, -15, fx * -11, -15])
      .fill({ color: JACKET, alpha: .92 })
      .stroke({ width: 1.3, color: OUTLINE, alpha: .55 });
    this.drawArm(g, fx * 0, -33, fx * 3, -24, fx * 5, -16.5, 5.2);
    for (const bootX of [fx * -6, fx * 3]) {
      g.moveTo(bootX, -15).lineTo(bootX, -7)
        .stroke({ width: 6, color: TROUSER, cap: "round" });
      this.drawBoot(g, bootX, 0, fx);
    }
    g.roundRect(fx * 8 - 2.6, -48.4, 5.2, 4.4, 2).fill(SKIN);
    g.moveTo(fx * 5.8, -45.8).lineTo(fx * 10.2, -44.9)
      .stroke({ width: 1.7, color: HAIR, cap: "round" });
    g.poly([fx * 2, -52, fx * 11, -50.4, fx * 9, -47.8, fx * 3, -48.8])
      .fill(HAIR);
    this.drawBrim(g, fx, 2.2);
  }

  /** East/west: nose leads, feet separated along travel, near arm
   *  swings opposite the front leg, brim tip points the way. */
  private drawStride(g: PixiGraphics, fx: FaceDirection): void {
    const ph = this.stridePhase();
    const frontX = fx * (9 + ph * 5), backX = fx * (-9 + ph * 5);
    for (const [hipX, bootX, lift] of [
      [fx * 1, frontX, Math.max(0, ph) * 3.4],
      [fx * -5, backX, Math.max(0, -ph) * 3.4],
    ] as const) {
      g.moveTo(hipX, -16).lineTo(bootX, -7 - lift)
        .stroke({ width: 6.2, color: TROUSER, cap: "round" });
      this.drawBoot(g, bootX, lift, fx);
    }
    const swing = -ph * 6;
    this.drawArm(g, fx * -1, -35, fx * (-3 + swing * .55), -27,
      fx * (-2 + swing), -19.5);
    g.poly([fx * 4, -48, fx * 9, -46.6, fx * 11.8, -43.6,
      fx * 9.4, -41, fx * 4, -40.6]).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .45 });
    g.circle(fx * 7.4, -46.4, 1.8).fill(HAIR);
    g.circle(fx * 8, -47.1, .65).fill(0xffffff);
    g.moveTo(fx * 8.6, -41.6).lineTo(fx * 11, -41.2)
      .stroke({ width: 1.2, color: HAIR, cap: "round" });
    this.drawBrim(g, fx);
  }

  /** Back view: rounded shoulders, tapered shaded torso, sleeves
   *  and arms swinging opposite the stride, no face. */
  private drawBackView(g: PixiGraphics): void {
    const ph = this.stridePhase();
    g.ellipse(-3, -47, 8.6, 7.2).fill(HAIR)
      .stroke({ width: 1.2, color: OUTLINE, alpha: .6 });
    g.roundRect(-6, -42.5, 6, 4.5, 2).fill(SKIN);
    g.poly([-13, -38, -11, -40, 5, -40, 7, -38, 6, -26, 5, -15,
      -11, -15, -12, -26]).fill(JACKET)
      .stroke({ width: 1.4, color: OUTLINE, alpha: .65 });
    g.poly([-13, -38, -6, -39, -7, -15, -11, -15, -12, -26])
      .fill({ color: 0xffffff, alpha: .14 });
    g.poly([1, -39, 7, -38, 5, -15, 0, -15]).fill(JACKET_DARK);
    g.moveTo(-12, -34).quadraticCurveTo(-3, -32.4, 6, -34)
      .stroke({ width: 1.3, color: JACKET_DARK, alpha: .85 });
    g.moveTo(-3, -38).lineTo(-3, -16)
      .stroke({ width: 1.4, color: JACKET_DARK });
    this.drawArm(g, -12, -37, -15.5, -28, -14.5, -20 - ph * 2.4);
    this.drawArm(g, 6, -37, 9.5, -28, 8.5, -20 + ph * 2.4);
    g.moveTo(-11, -20).lineTo(5, -20).stroke({ width: 3.2, color: BELT });
    for (const [hipX, bootX, lift] of [
      [-8, -8 + ph * 3.4, Math.max(0, ph) * 3.2],
      [2, 2 - ph * 3.4, Math.max(0, -ph) * 3.2],
    ] as const) {
      g.moveTo(hipX, -15).lineTo(bootX, -7 - lift)
        .stroke({ width: 6.2, color: TROUSER, cap: "round" });
      this.drawBoot(g, bootX, lift, 0);
    }
    this.drawBrim(g, 1);
  }

  /** Front view: face under the brim, rounded shoulders, placket,
   *  arms swinging opposite the stride, separated boots. */
  private drawFrontView(g: PixiGraphics): void {
    const ph = this.stridePhase();
    g.poly([-13, -37, -11, -39.5, 5, -39.5, 7, -37, 6, -26, 5, -15,
      -11, -15, -12, -26]).fill(JACKET)
      .stroke({ width: 1.4, color: OUTLINE, alpha: .65 });
    g.poly([-13, -37, -7, -38.5, -8, -15, -11, -15, -12, -26])
      .fill({ color: 0xffffff, alpha: .14 });
    g.moveTo(-3, -37).lineTo(-3, -16)
      .stroke({ width: 1.6, color: JACKET_DARK });
    for (const y of [-32, -27, -22]) g.circle(-3, y, 1.2).fill(BELT);
    g.moveTo(-11, -20).lineTo(5, -20).stroke({ width: 3.2, color: BELT });
    this.drawArm(g, -12, -36.5, -15.5, -28, -14.5, -20 + ph * 2.4);
    this.drawArm(g, 6, -36.5, 9.5, -28, 8.5, -20 - ph * 2.4);
    for (const [hipX, bootX, lift] of [
      [-8, -9 - ph * 3.4, Math.max(0, -ph) * 3.2],
      [2, 3 + ph * 3.4, Math.max(0, ph) * 3.2],
    ] as const) {
      g.moveTo(hipX, -15).lineTo(bootX, -7 - lift)
        .stroke({ width: 6.2, color: TROUSER, cap: "round" });
      this.drawBoot(g, bootX, lift, 0);
    }
    g.circle(-7, -46.5, 1.9).fill(HAIR);
    g.circle(3, -46.5, 1.9).fill(HAIR);
    g.poly([-2.8, -44.2, -1.2, -44.2, -2, -42.4]).fill(SKIN);
    g.moveTo(-5, -40.6).lineTo(-2, -39).lineTo(1, -40.6)
      .stroke({ width: 1.5, color: HAIR, cap: "round" });
    g.circle(-9.5, -42.8, 1.7).fill({ color: 0xe89a7a, alpha: .55 });
    g.circle(5.5, -42.8, 1.7).fill({ color: 0xe89a7a, alpha: .55 });
    this.drawBrim(g, 1);
  }

  private drawBlink(g: PixiGraphics, fx: FaceDirection, front: boolean): void {
    const eyes = front ? [-7, 3] : [fx * 8];
    for (const ex of eyes) {
      g.roundRect(ex - 2.6, -48.4, 5.2, 4.4, 2).fill(SKIN);
      g.moveTo(ex - 2.2, -46).lineTo(ex + 2.2, -46)
        .stroke({ width: 1.6, color: HAIR });
    }
  }

  private drawCelebrateArms(g: PixiGraphics): void {
    // Wide V, boy-thick sleeves/forearms, readable hands+fingers.
    for (const side of [-1, 1] as const) {
      const shoulderX = side * 5 - 2, shoulderY = -36;
      const elbowX = side * 12 - 2, elbowY = -49;
      const handX = side * (CELEBRATE_HAND_SPAN / 2) - 2;
      const handY = CELEBRATE_HAND_Y;
      g.circle(shoulderX, shoulderY, 3.6).fill(JACKET)
        .stroke({ width: 1.1, color: OUTLINE, alpha: .5 });
      g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
        .stroke({ width: CELEBRATE_ARM_WIDTH + 1.6, color: OUTLINE,
          cap: "round", alpha: .55 });
      g.moveTo(shoulderX, shoulderY).lineTo(elbowX, elbowY)
        .stroke({ width: CELEBRATE_ARM_WIDTH, color: JACKET,
          cap: "round" });
      g.moveTo(elbowX, elbowY).lineTo(handX, handY)
        .stroke({ width: CELEBRATE_ARM_WIDTH - .9, color: SKIN,
          cap: "round" });
      g.circle(handX, handY, 3.3).fill(SKIN)
        .stroke({ width: 1.15, color: OUTLINE, alpha: .65 });
      for (const dx of [-2.4, 0, 2.4]) {
        g.moveTo(handX + dx, handY - 2.5)
          .lineTo(handX + dx * 1.35, handY - 5)
          .stroke({ width: 1.7, color: SKIN, cap: "round" });
      }
    }
    this.drawBrim(g, 1);
  }

  /** Jump feet: legs + boots separated, toes out. */
  private drawSeparatedFeet(g: PixiGraphics): void {
    for (const side of [-1, 1] as const) {
      const hipX = side * 4 - 2, bootX = side * 8 - 2;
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
    const px = fx * 10;
    // Bent gripping arm; shoulder shifted into the lean.
    this.drawArm(g, fx * 1, -35, fx * 3, -26, px - fx * 5.5, -27);
    g.roundRect(px - 6, -36, 12, 16, 2).fill(0xf6e5bd)
      .stroke({ width: 1.6, color: 0x7a4a21 });
    g.rect(px - 6, -36, 12, 4.5).fill(0x7ba23f);
    g.circle(px, -27, 2.6).fill(0xe9b842);
    g.circle(px - 2.6, -23.5, 1.3).fill(0x60443a);
    g.circle(px + 2.6, -23.5, 1.3).fill(0x60443a);
    // Grip: hand + fingers wrapped over packet near edge.
    g.circle(px - fx * 5.5, -27, 3).fill(SKIN)
      .stroke({ width: 1, color: OUTLINE, alpha: .55 });
    for (const dy of [-3, 0, 3]) {
      g.moveTo(px - fx * 6.5, -27 + dy).lineTo(px - fx * 2.5, -27 + dy)
        .stroke({ width: 1.5, color: SKIN, cap: "round" });
    }
    // Planting gesture: sleeve down-forward, open hand, seed dots.
    const hx = fx * 17.5, hy = -15.5;
    this.drawArm(g, fx * 3, -33.5, fx * 10, -23, hx, hy, 5.2);
    for (const dx of [-2.4, 0, 2.4]) {
      g.moveTo(hx + dx, hy + 2).lineTo(hx + dx * 1.4, hy + 5)
        .stroke({ width: 1.3, color: SKIN, cap: "round" });
    }
    for (let i = 0; i < 4; i++) {
      g.circle(hx + fx * (2 + i * 2.2 - i * i * .35), hy + 6 + i * i * 1.1, 1.2)
        .fill(0x60443a);
    }
  }

  private drawWaterStream(g: PixiGraphics, fx: FaceDirection): void {
    // Hand gripping the can handle (can art carries the can; this
    // sleeve + fingers tie it to the boy), stream leaning out from
    // the spout then falling, splash where it lands.
    // Bent arm leaning into the can; hand wraps the handle.
    this.drawArm(g, fx * 2, -35, fx * 9, -30.5, fx * 16.5, -37.5);
    for (const dx of [-2.4, 0, 2.4]) {
      g.moveTo(fx * 16.5 + dx, -40).lineTo(fx * 16.5 + dx, -35.6)
        .stroke({ width: 1.4, color: SKIN, cap: "round" });
    }
    if (!toolPoseAt("water", this.actionElapsedMs).streamVisible) return;
    this.streamDrawn = true;
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      // Lean: fast horizontal exit, then gravity takes over.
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

  private drawBasket(g: PixiGraphics, fx: FaceDirection): void {
    const bx = fx * BASKET_OFFSET_X;
    const rimHalf = BASKET_WIDTH / 2;
    const bodyTopHalf = rimHalf - 1;
    const bodyBaseHalf = rimHalf - 5;
    const rimY = BASKET_RIM_Y;
    const baseY = BASKET_BASE_Y;
    // Bent arm to the handle apex; basket close against his side.
    this.drawArm(g, fx * 1, -34.5, bx - fx * 6, -26.5,
      bx, BASKET_HANDLE_TOP_Y + 3);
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
    this.overlay.clear();
    super.onDestroy();
  }
}

export function createBoyView(makeSprite: SpriteMaker): BoyView {
  return new BoyView(makeSprite);
}
