// Dig spot view (PR-182): a small soil mound ringed by dog
// pawprints on the grass. Display only (eventMode none); the tap
// is routed by the gesture layer's digSpotHit test so overlap
// priority stays honest. The mound and pawprints are always
// drawn, never animation-dependent: a waiting spot must read at
// a glance, at game size, in reduced motion too.
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";

type Graphics = InstanceType<typeof PIXI.Graphics>;

export interface DigSpotViewProps {
  x: number;
  y: number;
  reducedMotion: boolean;
  /** Boy is on his way: show the paw badge (tap feedback). */
  digging?: boolean;
}

const SOIL_DARK = 0x6e4f33;
const SOIL = 0x8a6540;
const SOIL_LIGHT = 0xac8256;
const PAW = 0x4a3423;
const PAW_LIGHT = 0xf6e5bd;
const RING = 0xffd76b;

/** One pawprint: main pad + four toe beans, rotated by `angle`. */
function drawPaw(
  g: Graphics, x: number, y: number, angle: number, s: number,
): void {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const at = (dx: number, dy: number): [number, number] =>
    [x + (dx * cos - dy * sin) * s, y + (dx * sin + dy * cos) * s];
  const pad = at(0, 2.4);
  g.ellipse(pad[0], pad[1], 4.6 * s, 3.4 * s)
    .fill({ color: PAW, alpha: .92 })
    .stroke({ width: 1.1 * s, color: PAW_LIGHT, alpha: .85 });
  for (const [dx, dy, r] of [
    [-4.6, -2.2, 1.7], [-1.6, -3.8, 1.9],
    [1.6, -3.8, 1.9], [4.6, -2.2, 1.7],
  ] as const) {
    const toe = at(dx, dy);
    g.ellipse(toe[0], toe[1], r * s, r * 1.25 * s)
      .fill({ color: PAW, alpha: .92 })
      .stroke({ width: .9 * s, color: PAW_LIGHT, alpha: .8 });
  }
}

/** Draw the mound + pawprints centred on (x, y). Shared by the
 *  gallery component and the in-game entity layer. Reviewer
 *  rounds 1-2: big lobed mound (72x36) with offset recessed
 *  hole and loose clods, one paw trail, cream dashed ring
 *  distinct from plot/Buy UI, paw badge while boy walks over. */
export function drawDigSpot(
  g: Graphics, x: number, y: number, now: number,
  reducedMotion: boolean, digging = false,
): void {
  g.ellipse(x, y + 10, 38, 11).fill({ color: 0x1f2f29, alpha: .26 });
  // Loose clods spilled south/east, big enough at live size.
  for (const [dx, dy, r] of [
    [-34, 10, 4.4], [-24, 15, 3.4], [30, 13, 4.6], [38, 6, 3.4],
    [-12, 17, 3], [18, 17, 3.8], [4, 18, 2.8], [40, 14, 2.6],
  ] as const) {
    g.circle(x + dx, y + dy, r).fill(SOIL)
      .stroke({ width: 1.4, color: SOIL_DARK, alpha: .85 });
    g.circle(x + dx - r * .3, y + dy - r * .35, r * .42)
      .fill({ color: SOIL_LIGHT, alpha: .95 });
  }
  // Main mound with four soil lobes breaking the ellipse.
  const rim: number[] = [];
  const rimRadii = [35, 33, 36, 34, 37, 34, 33, 36, 34, 33, 36, 34,
    32, 35, 33, 34];
  rimRadii.forEach((r, i) => {
    const a = i / rimRadii.length * Math.PI * 2;
    rim.push(x + Math.cos(a) * r, y + 1 + Math.sin(a) * r * .5);
  });
  g.poly(rim).fill(SOIL)
    .stroke({ width: 2.4, color: 0x4a3423, alpha: .95 });
  for (const [dx, dy, r] of [
    [-30, 6, 9], [28, -6, 8], [14, 12, 10], [-16, -11, 8],
  ] as const) {
    g.ellipse(x + dx, y + dy, r, r * .55).fill(SOIL)
      .stroke({ width: 1.6, color: SOIL_DARK, alpha: .55 });
    g.ellipse(x + dx - 2, y + dy - 2, r * .55, r * .3)
      .fill({ color: SOIL_LIGHT, alpha: .8 });
  }
  // Pale flat patch: waiting, not yet dug (reviewer P0: no black
  // hole). Three LARGE pawprints centred on it are the focal
  // point and the tap target read.
  g.ellipse(x, y - 2, 26, 11).fill(0xe8d3a8)
    .stroke({ width: 1.6, color: SOIL_DARK, alpha: .6 });
  drawPaw(g, x - 15, y + 3, -.5, 1.05);
  drawPaw(g, x, y - 4, -.2, 1.25);
  drawPaw(g, x + 15, y + 3, .15, 1.05);
  // Soft expanding ring (reviewer P0: dashes read as selection).
  const pulse = reducedMotion ? .55 : .35 + .3 * Math.sin(now / 620);
  const ringR = reducedMotion ? 46 : 44 + 5 * (0.5 + 0.5 * Math.sin(now / 620));
  g.ellipse(x, y + 3, ringR, ringR * .44)
    .stroke({ width: 3.5, color: 0xfff3d6, alpha: pulse });
  // Tap feedback: paw badge high above the mound while the boy
  // walks over, so the tap clearly registered.
  if (digging) {
    const bob = reducedMotion ? 0 : Math.sin(now / 260) * 2.4;
    g.circle(x, y - 42 + bob, 16).fill(0xfff3d6)
      .stroke({ width: 2.4, color: 0x4a3423 });
    drawPaw(g, x, y - 43 + bob, 0, 1.15);
  }
}

/** Reward reveal: disturbed-earth patch + cream dashed ring
 *  where the decoration/seed was found, for the reveal beat. */
export function drawDigReveal(
  g: Graphics, x: number, y: number, now: number,
  reducedMotion: boolean,
): void {
  g.ellipse(x, y + 4, 24, 10).fill(SOIL)
    .stroke({ width: 2, color: SOIL_DARK, alpha: .8 });
  g.ellipse(x - 4, y + 1, 13, 5.5).fill(SOIL_LIGHT);
  const pulse = reducedMotion ? .9 : .7 + .3 * Math.sin(now / 420);
  const dashes = 12;
  for (let i = 0; i < dashes; i++) {
    if (i % 2 === 1) continue;
    const a0 = i / dashes * Math.PI * 2;
    const a1 = (i + 1) / dashes * Math.PI * 2;
    g.moveTo(x + Math.cos(a0) * 34, y + Math.sin(a0) * 15)
      .lineTo(x + Math.cos(a1) * 34, y + Math.sin(a1) * 15)
      .stroke({ width: 3, color: 0xfff3d6, alpha: pulse, cap: "round" });
  }
}

export class DigSpotView extends EntityViewBase<DigSpotViewProps> {
  private readonly graphics = new PIXI.Graphics();

  constructor(props: DigSpotViewProps) {
    super(new PIXI.Container(), props);
    this.view.label = "digSpot";
    this.view.eventMode = "none";
    this.view.position.set(0, 0);
    this.view.zIndex = props.y + 6;
    this.view.addChild(this.graphics);
    this.render(props);
  }

  protected render(props: DigSpotViewProps): void {
    this.graphics.clear();
    drawDigSpot(this.graphics, props.x, props.y, 400,
      props.reducedMotion, props.digging);
  }

  /** Animated frame; gallery + scene tick own the clock. */
  tick(now: number): void {
    if (this.isDestroyed) return;
    this.graphics.clear();
    drawDigSpot(this.graphics, this.props.x, this.props.y, now,
      this.props.reducedMotion, this.props.digging);
  }
}

export function createDigSpotView(props: DigSpotViewProps): DigSpotView {
  return new DigSpotView(props);
}
