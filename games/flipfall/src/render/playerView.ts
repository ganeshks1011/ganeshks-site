import { FillGradient, Text } from "./pixi";
import type { Palette } from "../config";
import { mixColor } from "../core";
import type { Layout, PlayerState } from "../core";
import { EntityViewBase } from "./viewBase";

const SQUASH_X = 0.28;
const SQUASH_Y = 0.24;

// Player orb: trail, glow, gradient body, eye looking toward
// gravity, and a chevron showing which way the next flip goes.
export class PlayerView extends EntityViewBase {
  private readonly hint: Text;

  constructor() {
    super();
    this.hint = new Text({
      text: "",
      style: {
        fontFamily: "system-ui, sans-serif",
        fontSize: 15,
        fontWeight: "900",
        fill: 0xffffff,
      },
    });
    this.hint.anchor.set(0.5);
    this.hint.alpha = 0.8;
    this.container.addChild(this.hint);
  }

  render(
    layout: Layout,
    palette: Palette,
    player: PlayerState,
    visible: boolean,
    showHint: boolean,
  ): void {
    const g = this.graphics;
    g.clear();
    this.hint.visible = visible && showHint;
    if (!visible) return;
    const radius = layout.playerRadius;
    const x = layout.playerX;

    for (const point of player.trail) {
      if (point.life <= 0) continue;
      g.circle(point.x, point.y, radius * point.life * 0.62).fill({
        color: palette.a,
        alpha: point.life * 0.16,
      });
    }

    g.circle(x, player.y, radius * 1.9).fill({ color: palette.a, alpha: 0.13 });
    g.circle(x, player.y, radius * 1.4).fill({ color: palette.a, alpha: 0.16 });

    const squashX = 1 + player.squash * SQUASH_X;
    const squashY = 1 - player.squash * SQUASH_Y;
    const body = new FillGradient(
      x - radius * 0.4,
      player.y - radius * 0.5,
      x + radius,
      player.y + radius,
    );
    body.addColorStop(0, mixColor(palette.a, "#ffffff", 0.35));
    body.addColorStop(0.45, palette.a);
    body.addColorStop(1, palette.b);
    g.ellipse(x, player.y, radius * squashX, radius * squashY).fill(body);
    g.ellipse(x, player.y, radius * squashX, radius * squashY).stroke({
      width: 2,
      color: 0xffffff,
      alpha: 0.55,
    });

    // White-hot core offset toward travel; no pupil (read as an
    // eyeball in review). Direction notch sits inside the halo,
    // pointing where the next flip will send the player.
    g.circle(x - radius * 0.24, player.y - radius * 0.3, radius * 0.3).fill({
      color: 0xffffff,
      alpha: 0.8,
    });
    const notchY = player.y - player.gravity * radius * 1.28;
    const half = 7 * layout.scale;
    const tip = notchY - player.gravity * 8 * layout.scale;
    g.moveTo(x - half, notchY)
      .lineTo(x, tip)
      .lineTo(x + half, notchY)
      .stroke({ width: 3.5, color: 0xffffff, alpha: 0.9 });

    if (this.hint.visible) {
      this.hint.text =
        player.gravity > 0 ? "Tap to flip up" : "Tap to flip down";
      this.hint.style.fontSize = Math.round(15 * layout.scale);
      this.hint.position.set(
        x,
        player.y + (player.gravity > 0 ? -52 : 66) * layout.scale,
      );
    }
  }

  override destroy(): void {
    this.hint.destroy();
    super.destroy();
  }
}
