import type { Palette } from "../config";
import { mixColor } from "../core";
import type { Layout, Obstacle, Orb } from "../core";
import { obstacleTop } from "../systems";
import { EntityViewBase } from "./viewBase";

const ORB_COLOR = "#fde047";
const ORB_GLOW = "#facc15";
const CAP_HEIGHT = 6;
const INNER_INSET = 5;

// Obstacles and orbs. Few on screen at once, so one Graphics
// redrawn per frame is the simple, leak-free choice.
export class EntitiesView extends EntityViewBase {
  constructor() {
    super();
  }

  render(
    layout: Layout,
    palette: Palette,
    obstacles: readonly Obstacle[],
    orbs: readonly Orb[],
  ): void {
    const g = this.graphics;
    g.clear();
    for (const obstacle of obstacles) this.drawObstacle(layout, palette, obstacle);
    // Orbs after blocks: a risky orb hugging a block tip must
    // never be occluded by the block it tempts you toward.
    for (const orb of orbs) this.drawOrb(layout, orb);
  }

  private drawObstacle(layout: Layout, palette: Palette, obstacle: Obstacle): void {
    const g = this.graphics;
    const top = obstacleTop(obstacle, layout);
    const corner = 9 * layout.scale;
    const dark = mixColor(palette.b, "#14102e", 0.62);
    const mid = mixColor(palette.b, "#1e1b3a", 0.38);

    // Glow, body, inner panel, hazard cross, bright tip cap.
    g.roundRect(obstacle.x - 4, top - 2, obstacle.width + 8, obstacle.height + 4, corner + 3)
      .fill({ color: palette.b, alpha: 0.14 });
    g.roundRect(obstacle.x, top, obstacle.width, obstacle.height, corner).fill(mid);
    g.roundRect(
      obstacle.x + INNER_INSET,
      top + INNER_INSET,
      obstacle.width - INNER_INSET * 2,
      Math.max(0, obstacle.height - INNER_INSET * 2),
      Math.max(2, corner - 4),
    ).fill(dark);
    g.roundRect(
      obstacle.x + INNER_INSET + 3,
      top + INNER_INSET + 3,
      obstacle.width - (INNER_INSET + 3) * 2,
      Math.max(0, obstacle.height - (INNER_INSET + 3) * 2),
      Math.max(2, corner - 6),
    ).stroke({ width: 1.5, color: palette.b, alpha: 0.35 });
    g.roundRect(obstacle.x, top, obstacle.width, obstacle.height, corner)
      .stroke({ width: 2, color: palette.b, alpha: 0.95 });

    const capY =
      obstacle.side === "floor" ? top : top + obstacle.height - CAP_HEIGHT * layout.scale;
    g.roundRect(
      obstacle.x + 3,
      capY + (obstacle.side === "floor" ? 2 : -2),
      obstacle.width - 6,
      CAP_HEIGHT * layout.scale,
      3 * layout.scale,
    ).fill({ color: 0xffffff, alpha: 0.92 });
  }

  private drawOrb(layout: Layout, orb: Orb): void {
    const g = this.graphics;
    const pulse = 1 + Math.sin(orb.pulse) * 0.08;
    const radius = orb.radius * pulse;
    g.circle(orb.x, orb.y, radius * 1.7).fill({ color: ORB_GLOW, alpha: 0.12 });
    g.circle(orb.x, orb.y, radius * 1.3).fill({ color: ORB_GLOW, alpha: 0.16 });
    g.circle(orb.x, orb.y, radius).fill(ORB_COLOR);
    g.circle(orb.x, orb.y, radius).stroke({ width: 2, color: "#fff3b0", alpha: 0.95 });
    g.circle(orb.x - radius * 0.3, orb.y - radius * 0.3, radius * 0.34).fill({
      color: 0xffffff,
      alpha: 0.92,
    });
    void layout;
  }
}
