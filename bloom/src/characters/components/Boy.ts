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

export const BASKET_OFFSET_X = 18;
export const FLY_CROP_DEFAULT_Y = -36;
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
 * Pose overlays (north back, south front, blink, celebrate arms,
 * sleep) are drawn over the one side-profile sprite — the honest
 * limit of the current art: the base sprite always holds a watering
 * can, so idle/walk/celebrate/sleep still show that can until
 * empty-hands/back/front sprite variants land (PR-036 art gap).
 * The tool *layer* (packet/stream/basket) is exact: it appears
 * only while acting, keyframed by boyAction.toolPoseAt.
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

  constructor(makeSprite: SpriteMaker) {
    const view = new PIXI.Container();
    view.label = "boy";
    super(view, undefined);
    this.makeSprite = makeSprite;
    this.shadow = new PIXI.Graphics();
    this.shadow.ellipse(0, 2, 20, 6).fill({ color: 0x1f2f29, alpha: .30 });
    this.sprite = makeSprite("gardener", 49);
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
    const hairX = Math.min(fx * -3, fx * 13);
    g.roundRect(hairX, -55, 16, 15, 6).fill(HAIR);
    // Tapered jacket back, wide enough to cover torso and can.
    g.poly([fx * -8, -39, fx * 17, -39, fx * 20, -15, fx * -6, -15])
      .fill(JACKET);
    g.poly([fx * -8, -39, fx * 17, -39, fx * 18, -34, fx * -7, -34])
      .fill(JACKET_DARK);
    g.moveTo(fx * 5, -34).lineTo(fx * 6, -19)
      .stroke({ width: 2, color: JACKET_DARK });
    g.moveTo(fx * -7, -22).lineTo(fx * 19, -22)
      .stroke({ width: 4, color: BELT });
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
    for (const side of [-1, 1] as const) {
      g.moveTo(side * 8, -36).lineTo(side * 21, -58)
        .stroke({ width: 8.5, color: HAIR, cap: "round", alpha: .8 });
      g.moveTo(side * 8, -36).lineTo(side * 21, -58)
        .stroke({ width: 6, color: JACKET, cap: "round" });
      g.circle(side * 22, -60, 4).fill(SKIN)
        .stroke({ width: 1.4, color: HAIR, alpha: .55 });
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
    const px = fx * 14;
    g.roundRect(px - 9, -46, 18, 24, 3).fill(0xf6e5bd)
      .stroke({ width: 2, color: 0x7a4a21 });
    g.rect(px - 9, -46, 18, 7).fill(0x7ba23f);
    g.circle(px, -31, 4).fill(0xe9b842);
    g.circle(px - 4, -27, 2).fill(0x60443a);
    g.circle(px + 4, -27, 2).fill(0x60443a);
  }

  private drawWaterStream(g: PixiGraphics, fx: FaceDirection): void {
    // Stream exists only in its keyframe window (200–440ms); the
    // can itself is part of the base sprite (art gap, see header).
    if (!toolPoseAt("water", this.actionElapsedMs).streamVisible) return;
    this.streamDrawn = true;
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
    this.overlay.clear();
    super.onDestroy();
  }
}

export function createBoyView(makeSprite: SpriteMaker): BoyView {
  return new BoyView(makeSprite);
}
