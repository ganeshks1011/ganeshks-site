// Bee view (PR-181): hand-drawn pixel bee carrying coloured
// pollen between blooms. Display only; taps fall through
// (eventMode none), it flies above plots and never lands on
// signs or crops. drawBee is shared by the gallery component
// and the in-game ambient layer so both render the same bee.
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";

type Graphics = InstanceType<typeof PIXI.Graphics>;

export interface BeeViewProps {
  x: number;
  y: number;
  facing: -1 | 1;
  pollenColour: number;
  reducedMotion: boolean;
  /** 0..1 flight progress, for the gallery deliver state. */
  progress?: number;
}

const BODY = 0xf8c93c;
const BODY_DARK = 0x35241f;
const WING = 0xeaf6ff;
const OUTLINE = 0x3a2a1a;

/** Draw the bee centred on (x, y) at the given scale. Pollen
 *  dots under the body carry the source bloom colour; a small
 *  seed packet appears as progress nears delivery. */
export function drawBee(
  g: Graphics, x: number, y: number, facing: -1 | 1,
  pollenColour: number, now: number, reducedMotion: boolean,
  scale = 1, alpha = 1, progress = 0,
): void {
  const s = scale;
  const flap = reducedMotion ? 0.6 : 0.45 + Math.abs(Math.sin(now / 55)) * 0.55;
  const bob = reducedMotion ? 0 : Math.sin(now / 240) * 2 * s;
  const cy = y + bob;
  // Soft ground shadow so flight height reads.
  g.ellipse(x + 3 * s, y + 26 * s, 14 * s, 4.5 * s)
    .fill({ color: 0x2e4a22, alpha: alpha * 0.28 });
  // Wings first, behind the body.
  g.ellipse(x - 4 * s * facing, cy - 10 * s, 9 * s * flap, 5 * s)
    .fill({ color: WING, alpha: alpha * 0.65 })
    .stroke({ width: 1 * s, color: 0x9fc4d8, alpha: alpha * 0.8 });
  g.ellipse(x + 5 * s * facing, cy - 11 * s, 7 * s * flap, 4 * s)
    .fill({ color: WING, alpha: alpha * 0.55 });
  // Body: gold oval, dark stripes, head toward facing.
  g.ellipse(x, cy, 13 * s, 10 * s)
    .fill({ color: BODY, alpha })
    .stroke({ width: 1.6 * s, color: OUTLINE, alpha });
  for (const offset of [-6, 0, 6]) {
    const stripeX = x + offset * s * facing;
    const half = 9 * s * Math.sqrt(Math.max(0, 1 - (offset / 13) ** 2));
    g.moveTo(stripeX, cy - half)
      .quadraticCurveTo(stripeX + 2 * s * facing, cy, stripeX, cy + half)
      .stroke({ width: 3.4 * s, color: BODY_DARK, alpha });
  }
  g.circle(x + 12 * s * facing, cy - 2 * s, 5 * s)
    .fill({ color: BODY_DARK, alpha });
  g.ellipse(x + 13.5 * s * facing, cy - 3 * s, 2 * s, 2.6 * s)
    .fill({ color: 0x1f150f, alpha });
  g.circle(x + 14.2 * s * facing, cy - 4 * s, 0.9 * s)
    .fill({ color: 0xffffff, alpha });
  // Stinger at the tail.
  g.poly([
    x - 12 * s * facing, cy - 3 * s,
    x - 12 * s * facing, cy + 3 * s,
    x - 18 * s * facing, cy,
  ]).fill({ color: BODY_DARK, alpha });
  // Legs, then pollen sacs on the hind legs. State-true: no
  // pollen while hovering at the source (progress < 0.2), sacs
  // while carrying, sacs gone once the seed packet drops.
  for (const dx of [-6, 0, 6]) {
    g.moveTo(x + dx * s * facing, cy + 8 * s)
      .lineTo(x + (dx - 2) * s * facing, cy + 14 * s)
      .stroke({ width: 2.2 * s, color: BODY_DARK, alpha });
  }
  if (progress >= 0.2 && progress <= 0.82) {
    for (const dx of [-8, -3]) {
      g.circle(x + dx * s * facing, cy + 13 * s, 4.8 * s)
        .fill({ color: pollenColour, alpha })
        .stroke({ width: 1.1 * s, color: OUTLINE, alpha });
    }
    // A few grains trail behind.
    for (const [dx, dy] of [[-15, 6], [-20, 11], [-13, 16], [-24, 17], [-18, 21], [-27, 8]] as const) {
      g.circle(x + dx * s * facing, cy + dy * s, 2.2 * s)
        .fill({ color: pollenColour, alpha: alpha * 0.9 })
        .stroke({ width: 0.8 * s, color: OUTLINE, alpha: alpha * 0.7 });
    }
  }
  // Delivering: a tiny seed packet drops below the pollen.
  if (progress > 0.82) {
    const drop = Math.min(1, (progress - 0.82) / 0.18);
    const py = cy + (24 + drop * 22) * s;
    g.roundRect(x - 7 * s, py, 14 * s, 16 * s, 3 * s)
      .fill({ color: 0xfff3d6, alpha })
      .stroke({ width: 1.6 * s, color: 0x6e543a, alpha });
    g.moveTo(x - 7 * s, py + 4 * s).lineTo(x + 7 * s, py + 4 * s)
      .stroke({ width: 1.4 * s, color: 0x6e543a, alpha });
    g.circle(x, py + 10 * s, 3.4 * s)
      .fill({ color: pollenColour, alpha });
  }
}

export class BeeView extends EntityViewBase<BeeViewProps> {
  private readonly graphics = new PIXI.Graphics();

  constructor(props: BeeViewProps) {
    super(new PIXI.Container(), props);
    this.view.eventMode = "none";
    this.view.addChild(this.graphics);
    this.render(props);
  }

  protected render(props: BeeViewProps): void {
    this.graphics.clear();
    drawBee(this.graphics, props.x, props.y, props.facing,
      props.pollenColour, 400, props.reducedMotion, 1.15, 1,
      props.progress ?? 0);
  }

  /** Animated frame; gallery + scene tick own the clock. */
  tick(now: number): void {
    if (this.isDestroyed) return;
    this.graphics.clear();
    drawBee(this.graphics, this.props.x, this.props.y, this.props.facing,
      this.props.pollenColour, now, this.props.reducedMotion, 1.15, 1,
      this.props.progress ?? 0);
  }
}

export function createBeeView(props: BeeViewProps): BeeView {
  return new BeeView(props);
}
