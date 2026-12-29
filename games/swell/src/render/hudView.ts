import { COLORS } from "../config";
import { safeTopInset } from "../core";
import { CanvasViewBase } from "./viewBase";
import type { Layout, Rect } from "../core";
import type { GameSnapshot } from "../game";
import { streakGemMultiplier } from "../systems";
import { font, glassPanel } from "./text";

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
  private lastScore = -1;
  private scorePulseAt = 0;

  draw(ctx: CanvasRenderingContext2D, props: HudProps): void {
    const { layout, snapshot } = props;
    // The death card owns the screen; no duplicated HUD under it.
    if (snapshot.phase === "dead") {
      this.muteRect = null;
      return;
    }
    const top = 14 + safeTopInset(layout);
    if (snapshot.phase === "playing" || snapshot.phase === "dying") {
      this.drawScoreCapsule(ctx, props, top);
      this.drawMuteButton(ctx, layout, top, props.muted);
      return;
    }
    // Glass best pill, top-left (ready screen).
    ctx.font = font("800", 13);
    const bestText = `★ BEST ${props.bestScore}`;
    const bestW = ctx.measureText(bestText).width + 26;
    glassPanel(ctx, 12, top, bestW, 30, 15);
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.white;
    ctx.fillText(bestText, 12 + bestW / 2, top + 20);
    if (props.dayStreak > 1) {
      const streakText = `DAY STREAK ${props.dayStreak}`;
      const streakW = ctx.measureText(streakText).width + 26;
      glassPanel(ctx, 12, top + 38, streakW, 30, 15);
      ctx.fillText(streakText, 12 + streakW / 2, top + 58);
    }

    this.drawMuteButton(ctx, layout, top, props.muted);
  }

  private drawScoreCapsule(
    ctx: CanvasRenderingContext2D,
    props: HudProps,
    top: number,
  ): void {
    const { layout, snapshot } = props;
    // One line: score and distance. Puff meter below shows pop risk.
    let line = `${snapshot.score}  ·  ${snapshot.distanceM} m`;
    if (snapshot.beatTarget !== null) {
      line += snapshot.targetBeaten
        ? "  ·  TARGET BEATEN"
        : `  ·  BEAT ${snapshot.beatTarget}`;
    }
    ctx.font = font("800", 17);
    const capsuleW = Math.max(112, ctx.measureText(line).width + 36);
    const capsuleX = layout.w / 2 - capsuleW / 2;
    glassPanel(ctx, capsuleX, top, capsuleW, 44, 22, "2, 24, 38");
    ctx.save();
    ctx.shadowColor = "rgba(0, 40, 60, 0.55)";
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.white;
    if (snapshot.score !== this.lastScore) {
      this.lastScore = snapshot.score;
      this.scorePulseAt = snapshot.time;
    }
    const pulseAge = snapshot.time - this.scorePulseAt;
    const pulse = pulseAge < 0.28 ? 1 + 0.12 * (1 - pulseAge / 0.28) : 1;
    ctx.translate(layout.w / 2, top + 21);
    ctx.scale(pulse, pulse);
    ctx.fillText(line, 0, 6);
    ctx.restore();

    // Puff meter inside the capsule bottom edge.
    if (snapshot.phase === "playing") {
      const size = snapshot.orb.size;
      const barW = capsuleW - 28;
      const barX = layout.w / 2 - barW / 2;
      const barY = top + 34;
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.roundRect(barX, barY - 1, barW, 5, 3);
      ctx.fill();
      ctx.fillStyle = size < 0.9 ? "rgba(165,243,252,0.85)" : "rgba(255,138,122,0.95)";
      ctx.beginPath();
      ctx.roundRect(barX, barY - 1, Math.max(5, barW * size), 5, 3);
      ctx.fill();
      ctx.restore();
    }
  }

  private drawMuteButton(
    ctx: CanvasRenderingContext2D,
    layout: Layout,
    top: number,
    muted: boolean,
  ): void {
    const size = 44;
    const x = layout.w - size - 12;
    const y = top;
    void top;
    this.muteRect = { x, y, w: size, h: size };
    ctx.save();
    glassPanel(ctx, x, y, size, size, 14, "2, 24, 38");
    ctx.fillStyle = COLORS.white;
    ctx.font = font("800", 20);
    ctx.textAlign = "center";
    ctx.fillText(muted ? "✕" : "♪", x + size / 2, y + size / 2 + 6);
    ctx.restore();
  }
}
