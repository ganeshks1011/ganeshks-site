// Giant Sakura view (PR-184): hand-drawn pixel tree, one unique
// sprite map per stage (src/systems/sakura.ts). Display only
// (eventMode none) so it can never block a plot/sign tap; depth
// is the trunk base y, so crops, signs (z 90000) and indicators
// always draw above it. The canopy sits in the reserved strip
// above the plot band, so it never hides gameplay.
import { EntityViewBase } from "../../core/base";
import { PIXI } from "../pixi";
import {
  SAKURA_PALETTE, SAKURA_SPRITES,
} from "../../systems";
import type { SakuraStage } from "../../systems";

type Graphics = InstanceType<typeof PIXI.Graphics>;

export interface SakuraViewProps {
  x: number;
  y: number;
  stage: SakuraStage;
  width: number;
  reducedMotion: boolean;
}

interface PixelRun {
  col: number;
  row: number;
  length: number;
  colour: number;
}

/** Run-length rows so a giant tree is ~200 rects, not 1400. */
function spriteRuns(stage: SakuraStage): PixelRun[] {
  const rows = SAKURA_SPRITES[stage];
  const runs: PixelRun[] = [];
  rows.forEach((row, rowIndex) => {
    let col = 0;
    while (col < row.length) {
      const key = row[col];
      if (key === ".") {
        col++;
        continue;
      }
      let end = col + 1;
      while (end < row.length && row[end] === key) end++;
      runs.push({
        col, row: rowIndex, length: end - col,
        colour: SAKURA_PALETTE[key],
      });
      col = end;
    }
  });
  return runs;
}

const RUNS: Record<SakuraStage, PixelRun[]> = {
  sapling: spriteRuns("sapling"),
  young: spriteRuns("young"),
  full: spriteRuns("full"),
  giant: spriteRuns("giant"),
};

function spriteSize(stage: SakuraStage, width: number) {
  const rows = SAKURA_SPRITES[stage];
  const px = width / rows[0].length;
  return { px, height: px * rows.length };
}

/** Draw the tree with its trunk base at (x, y), canopy up.
 *  Shared by the in-game entity layer and the gallery card. */
export function drawSakura(
  g: Graphics, x: number, y: number,
  stage: SakuraStage, width: number,
): void {
  const { px, height } = spriteSize(stage, width);
  // Contact shadow + fallen-petal ring under the canopy.
  g.ellipse(x, y + 4, width * 0.40, Math.max(5, width * 0.085))
    .fill({ color: 0x1f2f29, alpha: .32 });
  g.ellipse(x - width * 0.18, y + 7, width * 0.20, Math.max(3, width * 0.045))
    .fill({ color: 0x1f2f29, alpha: .16 });
  g.ellipse(x + width * 0.20, y + 8, width * 0.17, Math.max(3, width * 0.04))
    .fill({ color: 0x1f2f29, alpha: .14 });
  g.ellipse(x, y + 2, width * 0.46, Math.max(5, width * 0.095))
    .fill({ color: 0xf4b8c9, alpha: .07 });
  const left = x - width / 2;
  const top = y - height;
  for (const run of RUNS[stage]) {
    g.rect(
      left + run.col * px, top + run.row * px,
      run.length * px + 0.5, px + 0.5,
    ).fill(run.colour);
  }
}

/** Canvas2D twin for the postcard (same sprite maps, same
 *  anchoring; X/Y map world to card px, scale is card px per
 *  world px). */
export function drawSakuraCanvas(
  g: CanvasRenderingContext2D,
  X: (x: number) => number,
  Y: (y: number) => number,
  scale: number,
  x: number, y: number,
  stage: SakuraStage, width: number,
): void {
  const { px, height } = spriteSize(stage, width);
  g.fillStyle = "rgba(31,47,41,.26)";
  g.beginPath();
  g.ellipse(X(x), Y(y + 3), width * 0.34 * scale,
    Math.max(4, width * 0.07) * scale, 0, 0, 7);
  g.fill();
  const left = x - width / 2;
  const top = y - height;
  for (const run of RUNS[stage]) {
    g.fillStyle = `#${run.colour.toString(16).padStart(6, "0")}`;
    g.fillRect(
      X(left + run.col * px), Y(top + run.row * px),
      run.length * px * scale + 0.5, px * scale + 0.5,
    );
  }
}

export class SakuraView extends EntityViewBase<SakuraViewProps> {
  private readonly graphics = new PIXI.Graphics();

  constructor(props: SakuraViewProps) {
    super(new PIXI.Container(), props);
    this.view.label = "sakura";
    this.view.eventMode = "none";
    // Depth-sorted by trunk base like other decor; signs and
    // indicators sit far above, crops in front of the trunk.
    this.view.zIndex = props.y;
    this.view.position.set(props.x, props.y);
    this.view.addChild(this.graphics);
    this.render(props);
  }

  protected render(props: SakuraViewProps): void {
    this.graphics.clear();
    drawSakura(this.graphics, 0, 0, props.stage, props.width);
  }
}

export function createSakuraView(props: SakuraViewProps): SakuraView {
  return new SakuraView(props);
}
