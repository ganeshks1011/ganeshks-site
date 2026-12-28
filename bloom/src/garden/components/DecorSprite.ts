import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";

export interface DecorSpriteProps { name: string; x: number; y: number; width: number; tint?: number }
const SHADOWED = ["sakura_tree", "torii", "bamboo", "lantern"];
/** Landmark/decor sprite with contact shadow where the art needs it. */
function buildDecorSpriteView(props: DecorSpriteProps, makeSprite: SpriteMaker) {
  const view = new PIXI.Container();
  view.label = `decor-${props.name}`;
  view.position.set(props.x, props.y);
  view.zIndex = props.y;
  if (SHADOWED.includes(props.name)) {
    const shadow = new PIXI.Graphics();
    shadow.ellipse(props.width * .06, -2, props.width * .40, Math.max(3, props.width * .10))
      .fill({ color: 0x1f2f29, alpha: .26 });
    shadow.ellipse(0, -6, props.width * .48, Math.max(4, props.width * .15))
      .fill({ color: 0xf6e5bd, alpha: .12 });
    view.addChild(shadow);
  }
  const sprite = makeSprite(props.name, props.width);
  if (props.tint) sprite.tint = props.tint;
  view.addChild(sprite);
  return view;
}

export class DecorSpriteView extends EntityViewBase<DecorSpriteProps> {
  constructor(props: DecorSpriteProps, makeSprite: SpriteMaker) {
    super(buildDecorSpriteView(props, makeSprite), props);
  }
}
export function createDecorSprite(props: DecorSpriteProps, makeSprite: SpriteMaker): DecorSpriteView {
  return new DecorSpriteView(props, makeSprite);
}
