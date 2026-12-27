import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";

export function measureGardenSignWidth(name: string): number {
  const text = new PIXI.Text({
    text: name,
    style: { fontFamily: "system-ui", fontSize: 16, fontWeight: "900" },
  });
  const width = Math.max(132, Math.min(168, Math.ceil(text.width) + 44));
  text.destroy();
  return width;
}
export interface GardenSignProps { name: string; x: number; y: number; width: number }
/** Garden-name sign: UI, always above crops (z 90000). */
function buildGardenSignView(props: GardenSignProps, makeSprite: SpriteMaker) {
  const view = new PIXI.Container();
  view.label = "nameSign";
  view.position.set(props.x, props.y);
  view.zIndex = 90000;
  const bw = props.width;
  const g = new PIXI.Graphics();
  g.ellipse(0, 25, bw * .34, 7).fill({ color: 0x39251f, alpha: .28 });
  g.rect(-bw / 2 + 16, -8, 8, 34).fill(0x60443a).stroke({ width: 2, color: 0x35241f });
  g.rect(bw / 2 - 24, -8, 8, 34).fill(0x60443a).stroke({ width: 2, color: 0x35241f });
  g.roundRect(-bw / 2, -46, bw, 46, 8).fill(0xb5814a).stroke({ width: 3, color: 0x60443a });
  g.roundRect(-bw / 2 + 5, -41, bw - 10, 36, 6).fill(0xf3d9a4).stroke({ width: 2, color: 0x8a5a2a });
  g.moveTo(-bw / 2 + 8, -23).lineTo(bw / 2 - 8, -23).stroke({ width: 1.5, color: 0xd8b878 });
  g.circle(-bw / 2 + 13, -36, 2.5).fill(0x60443a);
  g.circle(bw / 2 - 13, -36, 2.5).fill(0x60443a);
  g.circle(-bw / 2 + 13, -10, 2.5).fill(0x60443a);
  g.circle(bw / 2 - 13, -10, 2.5).fill(0x60443a);
  view.addChild(g);
  const icon = makeSprite("sakura_sprout", 24);
  icon.position.set(-bw / 2 + 24, -6);
  view.addChild(icon);
  const fontSize = props.name.length > 18 ? 12 : props.name.length > 13 ? 14 : 16;
  const text = new PIXI.Text({
    text: props.name,
    style: {
      fontFamily: "system-ui", fontSize, fontWeight: "900", fill: 0x35241f,
      align: "center", wordWrap: true, breakWords: true,
      wordWrapWidth: bw - 58, lineHeight: fontSize + 2,
    },
  });
  text.anchor.set(.5);
  text.position.set(14, -23);
  view.addChild(text);
  return view;
}

export class GardenSignView extends EntityViewBase<GardenSignProps> {
  readonly width: number;
  constructor(props: GardenSignProps, makeSprite: SpriteMaker) {
    super(buildGardenSignView(props, makeSprite), props);
    this.width = props.width;
  }
}
export function createGardenSign(props: GardenSignProps, makeSprite: SpriteMaker): GardenSignView {
  return new GardenSignView(props, makeSprite);
}
