import { cellCentre, cellPoly } from "../../geometry";
import type { CellCoord } from "../../geometry";
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import type { SpriteMaker } from "./SpriteFactory";

export interface FrontierPlotProps {
  cell: CellCoord; owned: Set<string>;
}
/** BUY ghost diamond, attached-edge highlight, centred lock. */
function buildFrontierPlotView(props: FrontierPlotProps, makeSprite: SpriteMaker) {
  const view = new PIXI.Container();
  view.label = "frontierPlot";
  const ov = new PIXI.Graphics();
  const f = props.cell;
  const pts = cellPoly(f.col, f.row), fp = pts.flat();
  ov.poly(fp).fill({ color: 0x8a9a5a, alpha: .22 });
  ov.poly(fp).fill({ color: 0x765039, alpha: .28 });
  const fc = cellCentre(f);
  ov.poly([fc[0], fc[1]-17, fc[0]+34, fc[1], fc[0], fc[1]+17, fc[0]-34, fc[1]])
    .stroke({ width: 1.4, color: 0xf6e5bd, alpha: .3 });
  const edgeFor: Record<string, [number, number]> = {
    "1,0": [1, 2], "-1,0": [3, 0], "0,1": [2, 3], "0,-1": [0, 1],
  };
  for (const key in edgeFor) {
    const [dc, dr] = key.split(",").map(Number);
    if (!props.owned.has((f.col + dc) + "," + (f.row + dr))) continue;
    const [a, b] = edgeFor[key];
    ov.moveTo(fp[a * 2], fp[a * 2 + 1]).lineTo(fp[b * 2], fp[b * 2 + 1])
      .stroke({ width: 3, color: 0xffd76b, alpha: .45 });
    break;
  }
  // Quiet locked plot: never out-shouts a plantable tile.
  ov.poly(fp).stroke({ width: 1.6, color: 0xf6e5bd, alpha: .32 });
  pts.forEach((pt) => {
    const dx = fc[0] - pt[0], dy = fc[1] - pt[1], len = Math.hypot(dx, dy) || 1;
    ov.moveTo(pt[0] + dx / len * 4, pt[1] + dy / len * 4)
      .lineTo(pt[0] + dx / len * 16, pt[1] + dy / len * 16)
      .stroke({ width: 2.5, color: 0xe9b842, alpha: .4 });
  });
  view.addChild(ov);
  const lock = makeSprite("lock", 22);
  lock.anchor.set(.5, .5);
  lock.position.set(fc[0], fc[1] + 2);
  lock.alpha = .85;
  view.addChild(lock);
  return view;
}

export class FrontierPlotView extends EntityViewBase<FrontierPlotProps> {
  constructor(props: FrontierPlotProps, makeSprite: SpriteMaker) {
    super(buildFrontierPlotView(props, makeSprite), props);
  }
}
export function createFrontierPlot(props: FrontierPlotProps, makeSprite: SpriteMaker): FrontierPlotView {
  return new FrontierPlotView(props, makeSprite);
}
