// Renderer facade: Canvas 2D paints first (fast, always works),
// Three.js 3D lazy-loads after first paint and takes over when
// its first frame is ready. WebGL failure keeps Canvas forever:
// never a blank screen. Both renderers read the same snapshot;
// gameplay never knows which is active.

import type { Heading, TurnTier, Vec } from "../core";
import type { GameSnapshot } from "../game";
import type { MascotState } from "../ui/mascot";
import type { SpriteContactDebug } from "../systems";
import { CanvasRenderer } from "./renderer";
import type { ThreeRenderer } from "./renderer3d";
import type {
  FrameStats, QualityTierId,
} from "../../../../shared/three-perf/src/index";

export class Renderer {
  private canvasRenderer: CanvasRenderer;
  private three: ThreeRenderer | null = null;
  private threeActive = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.canvasRenderer = new CanvasRenderer(canvas);
    const load = (): void => {
      void import("./renderer3d").then(({ ThreeRenderer }) => {
        try {
          const host = canvas.parentElement;
          if (!host) return;
          this.three = new ThreeRenderer(host);
          this.three.resize();
        } catch (error) {
          console.warn("VERGE Sprite 3D unavailable, staying on Canvas",
            error);
          this.three = null;
        }
      }).catch((error: unknown) => {
        console.warn("VERGE Sprite 3D chunk failed, staying on Canvas",
          error);
      });
    };
    // v26: load right after first Canvas paint. Idle-callback
    // delay (up to 1.2s) made players wait / watch a renderer
    // swap mid-run.
    requestAnimationFrame(() => window.setTimeout(load, 0));
  }

  resize(): void {
    this.canvasRenderer.resize();
    this.three?.resize();
  }

  resetCamera(): void {
    this.canvasRenderer.resetCamera();
    this.three?.resetCamera();
  }

  burst(at: Vec, color: string, count: number): void {
    if (!this.threeActive) this.canvasRenderer.burst(at, color, count);
    this.three?.burst(at, color, count);
  }

  floatText(at: Vec, text: string, color: string,
    scale = 1): void {
    if (!this.threeActive) {
      this.canvasRenderer.floatText(at, text, color, scale);
    }
    this.three?.floatText(at, text, color, scale);
  }

  onTurn(tier: TurnTier, at: Vec, headingAfter: Heading,
    speed = 0): void {
    if (!this.threeActive) {
      this.canvasRenderer.onTurn(tier, at, headingAfter, speed);
    }
    this.three?.onTurn(tier, at, headingAfter, speed);
  }

  grazeSparks(at: Vec, side: number): void {
    if (!this.threeActive) this.canvasRenderer.grazeSparks(at, side);
    this.three?.grazeSparks(at, side);
  }

  onFinish(at: Vec): void {
    if (!this.threeActive) this.canvasRenderer.onFinish(at);
    this.three?.onFinish(at);
  }

  setRiderState(state: MascotState): void {
    if (!this.threeActive) this.canvasRenderer.setRiderState(state);
    this.three?.setRiderState(state);
  }

  onStar(): void {
    if (!this.threeActive) this.canvasRenderer.onStar();
    this.three?.onStar();
  }

  /** Perf kit stats, null while still on the Canvas fallback. */
  perfInfo(): (FrameStats & { auto: boolean }) | null {
    if (!this.three) return null;
    return { ...this.three.perfStats(), auto: this.three.perfAuto() };
  }

  setPerfTier(tier: QualityTierId): void {
    this.three?.setPerfTier(tier);
  }

  freezeTurnArc(t01: number): void {
    this.three?.freezeTurnArc(t01);
  }

  resumeTurnArc(): void {
    this.three?.resumeTurnArc();
  }

  debugTurn(): {
    turnT: number; turnPose: string; turnOpacity: number;
    riderXPct: number; riderYPct: number;
    bankDeg: number; rideOpacity: number;
    floaterCount: number; floaterTexts: string[];
    contact: SpriteContactDebug;
    glyphs: Array<{
      modifier: string; segmentIndex: number; lane: number;
      xPct: number; yPct: number; diameterPx: number;
      opacity: number;
    }>;
  } | null {
    return this.threeActive && this.three
      ? this.three.debugTurn() : null;
  }

  debugPose(): { pose: string; texturePose: string | null } {
    return this.threeActive && this.three
      ? this.three.debugPose()
      : this.canvasRenderer.debugPose();
  }

  debugCamera(): {
    heroXPct: number; heroYPct: number;
    camYawDeg: number; camLateral: number;
  } | null {
    return this.threeActive && this.three
      ? this.three.debugCamera() : null;
  }

  riderBubbleAnchor(): { x: number; y: number } {
    return this.threeActive && this.three
      ? this.three.riderBubbleAnchor()
      : this.canvasRenderer.riderBubbleAnchor();
  }

  draw(snapshot: GameSnapshot, dt: number,
    ambientSeconds = 0): void {
    if (this.three && this.three.ready && !this.threeActive) {
      this.threeActive = true;
      this.three.canvas.style.display = "block";
      this.canvas.style.visibility = "hidden";
      document.body.dataset.renderer3d = "ready";
    }
    if (this.threeActive && this.three) {
      this.three.draw(snapshot, dt, ambientSeconds);
    } else {
      this.canvasRenderer.draw(snapshot, dt, ambientSeconds);
    }
  }
}
