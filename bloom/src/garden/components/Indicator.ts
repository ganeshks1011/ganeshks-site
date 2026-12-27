import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";

/** One primary indicator per crop: droplet, progress, pips, glow, pest. */
export function createDropletBadge(makeSprite: SpriteMaker) {
  const ring = new PIXI.Graphics();
  ring.position.set(31, -14); // badge scale in tick must not move its centre
  ring.circle(0, 0, 12.5).fill({ color: 0xfff8e6, alpha: .92 })
    .stroke({ width: 2.2, color: 0x276c7b, alpha: .95 });
  const droplet = makeSprite("droplet", 19);
  droplet.anchor.set(.5, .5);
  droplet.position.set(31, -14);
  return { ring, droplet, baseScale: droplet.scale.x };
}
export function drawProgressPetals(graphics: InstanceType<typeof PIXI.Graphics>, progress: number): void {
  const k = Math.max(0, Math.min(1, progress));
  graphics.clear(); // five petals fill as the crop grows
  for (let i = 0; i < 5; i++) {
    const a = -1.57 + i * 1.257, px = Math.cos(a) * 7, py = Math.sin(a) * 7;
    const filled = k >= (i + 1) / 5;
    graphics.ellipse(px, py, 4.6, 3)
      .fill({ color: filled ? 0xf4a9c0 : 0x35241f, alpha: filled ? .95 : .45 });
  }
  graphics.circle(0, 0, 2.6).fill({ color: 0xe9b842, alpha: .95 });
}
export function createRipeGlow() {
  const glow = new PIXI.Graphics();
  glow.ellipse(0, 8, 26, 9.5).fill({ color: 0xe9b842, alpha: .28 });
  glow.ellipse(0, 8, 26, 9.5).stroke({ width: 2.4, color: 0xffd76b, alpha: .85 });
  return glow;
}
export function createHarvestPips(total: number, left: number) {
  const pips = new PIXI.Graphics();
  for (let i = 0; i < total; i++) {
    const px = (i - (total - 1) / 2) * 11;
    pips.circle(px, 19, 3.6)
      .fill(i < left ? 0xe9b842 : 0x8a7558)
      .stroke({ width: 1.5, color: 0x35241f });
  }
  return pips;
}
export function createPestWarning(scale = 1) {
  const view = new PIXI.Container();
  const badge = new PIXI.Graphics();
  badge.circle(0, 0, 9 * scale).fill({ color: 0xe9b842, alpha: .95 });
  badge.circle(0, 0, 9 * scale).stroke({ width: 2 * scale, color: 0x1f150f, alpha: .9 });
  const text = new PIXI.Text({
    text: "!",
    style: { fontFamily: "system-ui", fontSize: 13 * scale, fontWeight: "900", fill: 0x35241f },
  });
  text.anchor.set(.5);
  view.addChild(badge, text);
  return view;
}
