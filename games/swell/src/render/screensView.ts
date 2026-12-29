import { COLORS } from "../config";
import { CanvasViewBase } from "./viewBase";
import type { Layout, Rect } from "../core";
import type { GameSnapshot } from "../game";
import { font, glassPanel, roundRectPath, wrapText } from "./text";

export interface ScreensProps {
  layout: Layout;
  snapshot: GameSnapshot;
  bestScore: number;
  copied: boolean;
}

// Ready screen and death card, canvas-drawn as in the original.
// Exposes the share button rect from the last death-card draw.
export class ScreensView extends CanvasViewBase<ScreensProps> {
  shareRect: Rect | null = null;

  draw(ctx: CanvasRenderingContext2D, props: ScreensProps): void {
    if (props.snapshot.phase === "ready") this.drawReady(ctx, props);
    if (props.snapshot.phase === "dead") this.drawDeathCard(ctx, props);
  }

  private drawReady(ctx: CanvasRenderingContext2D, props: ScreensProps): void {
    const { layout, snapshot } = props;
    const cx = layout.w / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = COLORS.white;
    ctx.font = font("900", Math.min(72, layout.w * 0.19));
    ctx.fillText("SWELL", cx, Math.max(layout.h * 0.25, 190));

    ctx.font = font("700", Math.min(18, layout.w * 0.045 + 4));
    ctx.fillStyle = COLORS.textSoft;
    ctx.fillText("Hold to rise. Release to sink.", cx, Math.max(layout.h * 0.25, 190) + 40);
    ctx.fillStyle = COLORS.gem;
    ctx.fillText("Puffed up scores. Puffed up pops.", cx, Math.max(layout.h * 0.25, 190) + 68);

    if (snapshot.beatTarget !== null) {
      const beatText = `BEAT ${snapshot.beatTarget}`;
      ctx.font = font("900", 15);
      const beatW = ctx.measureText(beatText).width + 34;
      glassPanel(ctx, cx - beatW / 2, Math.max(layout.h * 0.25, 190) + 86, beatW, 32, 16, "110, 78, 8");
      ctx.fillStyle = COLORS.white;
      ctx.fillText(beatText, cx, Math.max(layout.h * 0.25, 190) + 107);
    }

    const pulse = 1 + Math.sin(snapshot.time * 5) * 0.07;
    glassPanel(ctx, cx - 92, layout.h * 0.74 - 46, 184, 64, 32);
    ctx.save();
    ctx.translate(cx, layout.h * 0.74);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = COLORS.accentCyan;
    ctx.font = font("900", Math.min(44, layout.w * 0.12));
    ctx.fillText("HOLD", 0, 0);
    ctx.restore();

    ctx.fillStyle = COLORS.textGhost;
    ctx.font = font("600", 14);
    ctx.fillText("touch, mouse, or space", cx, layout.h * 0.74 + 34);
  }

  private drawDeathCard(
    ctx: CanvasRenderingContext2D,
    props: ScreensProps,
  ): void {
    const { layout, snapshot } = props;
    if (!snapshot.death) return;
    const cardW = Math.min(layout.w - 56, 320);
    const cardH = 348;
    const x = (layout.w - cardW) / 2;
    const y = Math.max(14, (layout.h - cardH) / 2);
    const cardScale = Math.min(1, (layout.h - 28) / cardH);

    ctx.fillStyle = "rgba(3, 24, 38, 0.42)";
    ctx.fillRect(0, 0, layout.w, layout.h);

    ctx.save();
    ctx.translate(layout.w / 2, y + cardH / 2);
    ctx.scale(cardScale, cardScale);
    ctx.translate(-layout.w / 2, -(y + cardH / 2));
    glassPanel(ctx, x, y, cardW, cardH, 32, "5, 38, 56");

    const cx = layout.w / 2;
    ctx.textAlign = "center";
    ctx.fillStyle = "#ff8a7a";
    ctx.font = font("800", 15);
    ctx.fillText("P O P !", cx, y + 52);

    ctx.fillStyle = COLORS.white;
    ctx.font = font("800", 76);
    ctx.fillText(String(snapshot.score), cx, y + 128);

    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.font = font("600", 13);
    ctx.fillText(
      snapshot.isNewBest ? "New best" : `Best ${props.bestScore}`,
      cx,
      y + 154,
    );

    const line = snapshot.death.line
      .replace(/, \d+px too puffed for Gate \d+/, ", too puffed")
      .replace(/ before Gate \d+/, "")
      .replace(/Hit Gate \d+/, "Hit the rocks");
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = font("600", 15);
    wrapText(ctx, line, cx, y + 188, cardW - 56, 21);

    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = font("600", 12);
    ctx.fillText("DISTANCE", cx, y + 228);
    ctx.fillStyle = COLORS.white;
    ctx.font = font("700", 22);
    ctx.fillText(`${snapshot.distanceM} m`, cx, y + 254);

    const buttonW = 196;
    const buttonH = 46;
    const buttonX = cx - buttonW / 2;
    const buttonY = y + cardH - 76;
    this.shareRect = {
      x: cx + (buttonX - cx) * cardScale,
      y: y + cardH / 2 + (buttonY - (y + cardH / 2)) * cardScale,
      w: buttonW * cardScale,
      h: buttonH * cardScale,
    };
    ctx.save();
    ctx.fillStyle = "rgba(255, 205, 92, 0.92)";
    roundRectPath(ctx, buttonX, buttonY, buttonW, buttonH, 23);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#17384a";
    ctx.font = font("800", 15);
    ctx.fillText(
      props.copied ? "Copied. Send it." : "Share challenge",
      cx,
      buttonY + 29,
    );

    ctx.fillStyle = "rgba(255,255,255,0.66)";
    ctx.font = font("600", 13);
    ctx.fillText("Tap anywhere to retry", cx, y + cardH - 16);
    ctx.restore();
  }
}
