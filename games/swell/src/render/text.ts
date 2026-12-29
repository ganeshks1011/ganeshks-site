export function font(weight: string, size: number): string {
  return `${weight} ${Math.round(size)}px system-ui, -apple-system, "Segoe UI", sans-serif`;
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): void {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.forEach((entry, index) => {
    ctx.fillText(entry, cx, y + index * lineHeight);
  });
}

// Frosted-glass panel: translucent gradient, bright rim, top
// highlight. Canvas cannot backdrop-blur, so the gradient and
// rim carry the glass read.
export function glassPanel(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
  tint = "10, 60, 84",
): void {
  ctx.save();
  ctx.shadowColor = "rgba(0, 20, 34, 0.35)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, `rgba(255, 255, 255, 0.28)`);
  grad.addColorStop(0.45, `rgba(${tint}, 0.34)`);
  grad.addColorStop(1, `rgba(${tint}, 0.48)`);
  ctx.fillStyle = grad;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 1.2;
  roundRectPath(ctx, x + 0.6, y + 0.6, w - 1.2, h - 1.2, r);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + r, y + 1.4);
  ctx.lineTo(x + w - r, y + 1.4);
  ctx.stroke();
  ctx.restore();
}
