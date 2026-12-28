// Companion Hearts view (PR-180): soft glow + small hand-drawn
// hearts at the shared edge of a friendly pair. Display only; taps
// fall through to the crop underneath (eventMode none).
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";

type Graphics = InstanceType<typeof PIXI.Graphics>;

export interface CompanionHeartsProps {
  x: number; y: number; reducedMotion: boolean; phase?: number;
}

const HEART = 0xf94d7b;
const HEART_LIGHT = 0xf4a9c0;
const OUTLINE = 0xfff7e6;

function drawHeart(g: Graphics, x: number, y: number, s: number, alpha: number): void {
  g.circle(x - 3.2 * s, y - 2.4 * s, 3.4 * s)
    .fill({ color: HEART, alpha })
    .stroke({ width: 1.6, color: OUTLINE, alpha });
  g.circle(x + 3.2 * s, y - 2.4 * s, 3.4 * s)
    .fill({ color: HEART, alpha })
    .stroke({ width: 1.6, color: OUTLINE, alpha });
  g.poly([x - 6 * s, y - 1 * s, x + 6 * s, y - 1 * s, x, y + 7 * s])
    .fill({ color: HEART, alpha });
  g.circle(x - 2.6 * s, y - 3.4 * s, 1.3 * s)
    .fill({ color: HEART_LIGHT, alpha: alpha * .9 });
}

/** Draw one pair's hearts into a pooled Graphics (scene fx layer).
 *  One persistent heart locked to the shared edge (reviewer P0):
 *  state information must not depend on catching an animation frame.
 *  Two small particles are decoration only. */
export function drawCompanionHearts(
  g: Graphics, x: number, y: number, now: number,
  reducedMotion: boolean, phase = 0,
): void {
  const pulse = reducedMotion ? .16 : .14 + .05 * Math.sin(now / 520 + phase);
  g.ellipse(x, y + 28, 30, 11).fill({ color: 0xf4a9c0, alpha: pulse });
  if (!reducedMotion) {
    for (let i = 0; i < 2; i++) {
      const k = ((now + phase * 300 + i * 800) % 1600) / 1600;
      const hx = x + (i === 0 ? -14 : 14);
      const hy = y + 4 - k * 16;
      drawHeart(g, hx, hy, .55, Math.sin(k * Math.PI) * .8);
    }
  }
  const bob = reducedMotion ? 0 : Math.sin(now / 800 + phase) * 2;
  const scale = reducedMotion ? 1.55 : 1.55 + Math.sin(now / 800 + phase) * .1;
  drawHeart(g, x, y + bob, scale, 1);
}

export class CompanionHeartView extends EntityViewBase<CompanionHeartsProps> {
  private readonly graphics = new PIXI.Graphics();

  constructor(props: CompanionHeartsProps) {
    super(new PIXI.Container(), props);
    this.view.eventMode = "none";
    this.view.addChild(this.graphics);
    this.render(props);
  }

  protected render(props: CompanionHeartsProps): void {
    this.graphics.clear();
    drawCompanionHearts(this.graphics, props.x, props.y, 400,
      props.reducedMotion, props.phase || 0);
  }

  /** Animated frame; gallery + scene tick own the clock. */
  tick(now: number): void {
    if (this.isDestroyed) return;
    this.graphics.clear();
    drawCompanionHearts(this.graphics, this.props.x, this.props.y, now,
      this.props.reducedMotion, this.props.phase || 0);
  }
}

export function createCompanionHearts(props: CompanionHeartsProps): CompanionHeartView {
  return new CompanionHeartView(props);
}
