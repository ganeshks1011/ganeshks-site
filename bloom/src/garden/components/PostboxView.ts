// Mystery Seed Postbox view (PR-183): a small wooden postbox
// beside the garden sign. Display only (eventMode none); the tap
// is routed by the gesture layer's postboxHit test so sign/crop
// overlap priority stays honest. Waiting state reads at a glance:
// red flag up, cream packet with "?" leaning out of the slot.
// Empty state is quiet: flag down, no packet, no badge, ever.
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";

type Graphics = InstanceType<typeof PIXI.Graphics>;

export interface PostboxViewProps {
  x: number;
  y: number;
  waiting: boolean;
  reducedMotion: boolean;
}

const WOOD = 0x9a6b3f;
const WOOD_DARK = 0x5d4028;
const WOOD_LIGHT = 0xc08d54;
const ROOF = 0x7a4a35;
const FLAG = 0xa63d2a; // torii red-brown, calm
const PACKET = 0xf6e5bd;
const PACKET_EDGE = 0x8a6a3a;

/** Seed packet: cream envelope, folded flap, big "?". Shared by
 *  the postbox, the gallery sheet card and the reveal states.
 *  Never shows a plant name or sprite: the surprise is the point. */
export function drawMysteryPacket(
  g: Graphics, x: number, y: number, scale: number, tilt = 0,
): void {
  const w = 30 * scale;
  const h = 38 * scale;
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const at = (dx: number, dy: number): [number, number] =>
    [x + (dx * cos - dy * sin), y + (dx * sin + dy * cos)];
  const corners = [
    at(-w / 2, -h / 2), at(w / 2, -h / 2),
    at(w / 2, h / 2), at(-w / 2, h / 2),
  ].flat();
  g.poly(corners).fill(PACKET)
    .stroke({ width: 2.2 * scale, color: PACKET_EDGE });
  // Folded, stitched top seam: a seed packet, not an envelope.
  const seam = [
    at(-w / 2, -h / 2), at(w / 2, -h / 2),
    at(w / 2, -h / 2 + 8 * scale), at(-w / 2, -h / 2 + 8 * scale),
  ].flat();
  g.poly(seam).fill(0xecd3a0)
    .stroke({ width: 1.4 * scale, color: PACKET_EDGE, alpha: .8 });
  { // One folded seam line (dashes read as calendar binding).
    const a = at(-w / 2 + 3 * scale, -h / 2 + 4 * scale);
    const b = at(w / 2 - 3 * scale, -h / 2 + 4 * scale);
    g.moveTo(a[0], a[1]).lineTo(b[0], b[1])
      .stroke({ width: 1.3 * scale, color: PACKET_EDGE, alpha: .55 });
  }
  // Three seed shapes under the "?" (never a badge dot).
  for (const dx of [-7, 0, 7]) {
    const seed = at(dx * scale, h / 2 - 5.5 * scale);
    g.ellipse(seed[0], seed[1], 2.4 * scale, 3.4 * scale)
      .fill(0x8a6540).stroke({ width: 1 * scale, color: 0x5d4028 });
  }
}

/** "?" glyph centred on (x, y); drawn as text so it stays crisp. */
export function mysteryQuestion(
  x: number, y: number, size: number,
): InstanceType<typeof PIXI.Text> {
  const text = new PIXI.Text({
    text: "?",
    style: {
      fontFamily: "system-ui", fontSize: size, fontWeight: "900",
      fill: 0x8a5a2a,
    },
  });
  text.anchor.set(.5);
  text.position.set(x, y);
  return text;
}

/** Draw the postbox centred on (x, y): y is the ground line.
 *  Shared by the gallery component and the in-game entity layer. */
export function drawPostbox(
  g: Graphics, x: number, y: number, waiting: boolean,
  now: number, reducedMotion: boolean,
): void {
  g.ellipse(x, y + 3, 32, 9).fill({ color: 0x1f2f29, alpha: .34 });
  g.ellipse(x, y + 2, 20, 6).fill({ color: 0x1f2f29, alpha: .3 });
  // Post + brace.
  g.rect(x - 4, y - 34, 8, 36).fill(WOOD_DARK)
    .stroke({ width: 1.8, color: 0x3d2a1a });
  g.poly([x - 4, y - 16, x - 18, y - 30, x - 13, y - 33, x - 4, y - 22])
    .fill(WOOD).stroke({ width: 1.4, color: WOOD_DARK, alpha: .8 });
  // Box body with plank lines.
  g.roundRect(x - 26, y - 68, 52, 38, 6).fill(WOOD)
    .stroke({ width: 2.6, color: WOOD_DARK });
  g.roundRect(x - 21, y - 63, 42, 28, 4).fill(WOOD_LIGHT)
    .stroke({ width: 1.6, color: WOOD_DARK, alpha: .65 });
  g.moveTo(x - 21, y - 54).lineTo(x + 21, y - 54)
    .stroke({ width: 1.4, color: WOOD_DARK, alpha: .45 });
  g.moveTo(x - 21, y - 45).lineTo(x + 21, y - 45)
    .stroke({ width: 1.4, color: WOOD_DARK, alpha: .45 });
  // Pixel speckle so the flat wood sits with the pixel garden.
  for (const [dx, dy] of [[-16, -58], [-6, -50], [8, -60], [16, -48],
      [-12, -40], [4, -42], [14, -57], [-18, -46]] as const) {
    g.rect(x + dx, y + dy, 3, 2)
      .fill({ color: WOOD_DARK, alpha: .35 });
  }
  // Arched roof.
  g.poly([
    x - 30, y - 66, x - 24, y - 80, x - 10, y - 86,
    x + 10, y - 86, x + 24, y - 80, x + 30, y - 66,
  ]).fill(ROOF).stroke({ width: 2.6, color: 0x4a2c1e });
  g.moveTo(x - 24, y - 78).lineTo(x + 24, y - 78)
    .stroke({ width: 1.6, color: 0xa9714b, alpha: .9 });
  for (const dx of [-16, -6, 4, 14]) {
    g.moveTo(x + dx, y - 85).lineTo(x + dx + 3, y - 72)
      .stroke({ width: 1.3, color: 0x4a2c1e, alpha: .55 });
  }
  // Letter slot.
  g.roundRect(x - 14, y - 62, 28, 6, 3).fill(0x35241f)
    .stroke({ width: 1.4, color: WOOD_DARK });
  // Flag: up + red when a packet waits, down and quiet otherwise.
  const flagPivotX = x + 29;
  const flagPivotY = y - 40;
  g.circle(flagPivotX, flagPivotY, 3.4).fill(WOOD_DARK);
  if (waiting) {
    const wave = reducedMotion ? 0 : Math.sin(now / 480) * 1.6;
    g.rect(flagPivotX - 1.8, flagPivotY - 44, 3.6, 44).fill(0x7a5230)
      .stroke({ width: 1.1, color: WOOD_DARK, alpha: .9 });
    g.poly([
      flagPivotX + 1, flagPivotY - 44 + wave,
      flagPivotX + 17, flagPivotY - 41 + wave,
      flagPivotX + 13, flagPivotY - 36.5 + wave,
      flagPivotX + 17, flagPivotY - 32 + wave,
      flagPivotX + 1, flagPivotY - 33,
    ]).fill(FLAG).stroke({ width: 1.6, color: 0x5d2413 });
  } else {
    g.rect(flagPivotX - 1.5, flagPivotY - 4, 3, 24).fill(0x7a5230)
      .stroke({ width: 1, color: WOOD_DARK, alpha: .8 });
    g.poly([
      flagPivotX + 1, flagPivotY + 10,
      flagPivotX + 14, flagPivotY + 13,
      flagPivotX + 14, flagPivotY + 20,
      flagPivotX + 1, flagPivotY + 21,
    ]).fill(0x8a4a38).stroke({ width: 1.4, color: 0x5d2413, alpha: .8 });
  }
  if (!waiting) return;
  // Packet tucked into the slot, gentle bob; flag + packet are
  // signal enough, no ring (that language belongs to the dog).
  const bob = reducedMotion ? 0 : Math.sin(now / 620) * 1.6;
  drawMysteryPacket(g, x - 8, y - 63 + bob, 1.05, -.08);
  // Front lip over the packet's bottom edge: it emerges, not sticks.
  g.roundRect(x - 24, y - 45, 48, 7, 3).fill(WOOD)
    .stroke({ width: 1.6, color: WOOD_DARK, alpha: .85 });
}

export class PostboxView extends EntityViewBase<PostboxViewProps> {
  private readonly graphics = new PIXI.Graphics();
  private question: InstanceType<typeof PIXI.Text> | null = null;

  constructor(props: PostboxViewProps) {
    super(new PIXI.Container(), props);
    this.view.label = "postbox";
    this.view.eventMode = "none";
    // Above crops, below the garden sign (z 90000): the sign's
    // name always stays readable (PR-051).
    this.view.zIndex = 89999;
    this.view.position.set(props.x, props.y);
    this.view.addChild(this.graphics);
    this.render(props);
  }

  protected render(props: PostboxViewProps): void {
    this.graphics.clear();
    drawPostbox(this.graphics, 0, 0, props.waiting, 400,
      props.reducedMotion);
    if (this.question) {
      this.view.removeChild(this.question);
      this.question.destroy();
      this.question = null;
    }
    if (props.waiting) {
      this.question = mysteryQuestion(-8, -64, 24);
      this.view.addChild(this.question);
    }
  }

  /** Animated frame; gallery + scene tick own the clock. */
  tick(now: number): void {
    if (this.isDestroyed) return;
    this.graphics.clear();
    drawPostbox(this.graphics, 0, 0, this.props.waiting, now,
      this.props.reducedMotion);
    if (this.question) {
      const bob = this.props.reducedMotion
        ? 0 : Math.sin(now / 620) * 1.6;
      this.question.position.set(-8, -64 + bob);
    }
  }
}

export function createPostboxView(props: PostboxViewProps): PostboxView {
  return new PostboxView(props);
}
