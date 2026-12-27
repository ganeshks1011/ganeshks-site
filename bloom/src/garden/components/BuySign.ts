import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";

export function measureBuySignWidth(label: string): number {
  const text = new PIXI.Text({
    text: label,
    style: { fontFamily: "system-ui", fontSize: 11, fontWeight: "900" },
  });
  const width = Math.max(96, Math.ceil(text.width) + 28);
  text.destroy();
  return width;
}
export interface BuySignProps {
  label: string; price: number; affordable: boolean; x: number; y: number; width: number;
}
/** BUY sign: UI, always above crops (z 90001), dimmed when unaffordable, price stays readable. */
function buildBuySignView(props: BuySignProps) {
  const view = new PIXI.Container();
  view.label = "buySign";
  view.position.set(props.x, props.y);
  view.zIndex = 90001;
  const bw = props.width;
  const g = new PIXI.Graphics();
  g.ellipse(0, 16, 26, 7).fill({ color: 0x39251f, alpha: .28 });
  g.moveTo(0, 0).lineTo(0, 30).stroke({ width: 6, color: 0x60443a });
  g.roundRect(-bw / 2, 22, bw, 46, 8).fill(0xf3d9a4).stroke({ width: 3, color: 0x7a4a21 });
  g.circle(-24, 55, 9).fill(0xe9b842).stroke({ width: 2, color: 0x8a5a12 });
  view.addChild(g);
  const title = new PIXI.Text({
    text: props.label,
    style: { fontFamily: "system-ui", fontSize: 11, fontWeight: "900", fill: 0x964732 },
  });
  title.anchor.set(.5);
  title.position.set(0, 37);
  view.addChild(title);
  view.alpha = props.affordable ? 1 : .88;
  const price = new PIXI.Text({
    text: String(props.price),
    style: {
      fontFamily: "system-ui", fontSize: 20, fontWeight: "900",
      fill: props.affordable ? 0x35241f : 0x5d4a33,
    },
  });
  price.anchor.set(0, .5);
  price.position.set(-11, 56);
  view.addChild(price);
  return view;
}

export class BuySignView extends EntityViewBase<BuySignProps> {
  readonly width: number;
  constructor(props: BuySignProps) {
    super(buildBuySignView(props), props);
    this.width = props.width;
  }
}
export function createBuySign(props: BuySignProps): BuySignView {
  return new BuySignView(props);
}
