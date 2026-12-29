import { COLORS } from "../config";
import { safeTopInset } from "../core";
import { CanvasViewBase } from "./viewBase";
import type { Layout, Rect } from "../core";
import type { GameSnapshot } from "../game";
import { streakGemMultiplier } from "../systems";
import { font, roundRectPath } from "./text";

export interface HudProps {
  layout: Layout;
  snapshot: GameSnapshot;
  bestScore: number;
  dayStreak: number;
  muted: boolean;
}

// Canvas HUD, as in the original game. Exposes the mute button
// rect from the last draw so the app can hit-test presses.
export class HudView extends CanvasViewBase<HudProps> {
  muteRect: Rect | null = null;

  draw(ctx: CanvasRenderingContext2D, props: HudProps): void {
    const { layout, snapshot } = props;
    // The death card owns the screen; no duplicated HUD under it.
    if (snapshot.phase === "dead") {
      this.muteRect = null;
      return;
    }
    const top = 18 + safeTopInset(layout);
    ctx.textAlign = "left";
    ctx.fillStyle = COLORS.textMuted;
    ctx.font = font("700", 14);
    ctx.fillText(`BEST ${props.bestScore}`, 16, top + 14);
    if (props.dayStreak > 1) {
      ctx.fillText(`DAY STREAK ${props.dayStreak}`, 16, top + 36);
    }

    if (snapshot.phase === "playing" || snapshot.phase === "dying") {
      // Shadow keeps the score stack readable when a gate pillar
      // passes behind it (reviewer P1, 2026-12-28).
      // No backdrop panel: it would hide an incoming gate tip.
      // A strong shadow keeps text readable over a pillar.
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 1;
      ctx.textAlign = "center";
      ctx.fillStyle = COLORS.white;
      ctx.font = font("900", Math.min(64, layout.w * 0.16));
      ctx.fillText(String(snapshot.score), layout.w / 2, top + 54);

      ctx.font = font("800", 15);
      ctx.fillStyle = "rgba(255,255,255,0.78)";
      let line = `GATE ${snapshot.currentGate}`;
      if (snapshot.streak > 0) {
        line += `   STREAK ${snapshot.streak}   GEMS x${streakGemMultiplier(snapshot.streak)}`;
      }
      ctx.fillText(line, layout.w / 2, top + 80);

      if (snapshot.beatTarget !== null) {
        ctx.fillStyle = snapshot.targetBeaten
          ? COLORS.targetGreen
          : COLORS.gem;
        ctx.font = font("800", 15);
        ctx.fillText(
          snapshot.targetBeaten
            ? "TARGET BEATEN"
            : `BEAT ${snapshot.beatTarget}`,
          layout.w / 2,
          top + 104,
        );
      }
      ctx.restore();
    }

    this.drawMuteButton(ctx, layout, top, props.muted);
  }

  private drawMuteButton(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    top: number,
    muted: boolean,
  ): void {
    const size = 40;
    const x = layout.w - size - 12;
    const y = layout.h - size - 34;
    void top;
    this.muteRect = { x, y, w: size, h: size };
    ctx.save();
    ctx.fillStyle = COLORS.muteFill;
    roundRectPath(ctx, x, y, size, size, 12);
    ctx.fill();
    ctx.fillStyle = COLORS.white;
    ctx.font = font("800", 20);
    ctx.textAlign = "center";
    ctx.fillText(muted ? "✕" : "♪", x + size / 2, y + size / 2 + 6);
    ctx.restore();
  }
}
