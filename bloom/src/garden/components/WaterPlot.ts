import { cellCentre } from "../../geometry";
import type { Cell } from "../../types";
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";

/** Pond / paddy surface sprite sitting on its plot diamond. */
function buildWaterPlotView(cell: Cell, kind: "pond" | "paddy", makeSprite: SpriteMaker) {
  const centre = cellCentre(cell);
  const view = new PIXI.Container();
  view.label = `${kind}Plot`;
  view.position.set(centre[0], centre[1]);
  view.zIndex = centre[1] + 10;
  const sprite = makeSprite(kind, 86);
  sprite.y = 20;
  view.addChild(sprite);
  return view;
}

export class WaterPlotView extends EntityViewBase {
  constructor(cell: Cell, kind: "pond" | "paddy", makeSprite: SpriteMaker) {
    super(buildWaterPlotView(cell, kind, makeSprite), undefined);
  }
}
export function createWaterPlot(cell: Cell, kind: "pond" | "paddy", makeSprite: SpriteMaker): WaterPlotView {
  return new WaterPlotView(cell, kind, makeSprite);
}
