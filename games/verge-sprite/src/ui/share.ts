import { CANONICAL_URL } from "../config";
import type { RunRequest } from "../core";
import type { RunResult } from "../game";
import riderCelebrateUrl from "../assets/rider-celebrate-rear.webp";

// Idle-preloaded so the synchronous share-card render can draw
// Cookie on the card (vs3 P2: hero on the share card) without
// competing with first paint. If it has not loaded yet the
// card simply omits him.
const shareHeroImage: HTMLImageElement | null =
  typeof Image !== "undefined" ? new Image() : null;
if (shareHeroImage && typeof window !== "undefined") {
  const load = (): void => {
    shareHeroImage.src = riderCelebrateUrl;
  };
  const idleWindow = window as Window & {
    requestIdleCallback?: (
      callback: () => void,
      options?: { timeout: number },
    ) => void;
  };
  if (idleWindow.requestIdleCallback) {
    idleWindow.requestIdleCallback(load, { timeout: 4000 });
  } else {
    window.setTimeout(load, 2500);
  }
}

// Challenge links carry the exact seed, so the recipient rides
// the identical ridge and sees a flag where the sender fell.

export function challengeUrl(request: RunRequest, result: RunResult): string {
  const params = new URLSearchParams({
    s: request.seed,
    beat: String(result.score),
    d: String(result.fallTurn),
  });
  if (request.mode === "levels") params.set("l", String(request.level));
  if (request.mode === "daily") params.set("daily", "1");
  if (request.mode === "endless") params.set("endless", "1");
  return `${CANONICAL_URL}?${params.toString()}`;
}

function modeLabel(request: RunRequest, result: RunResult): string {
  if (request.mode === "daily") {
    const now = new Date();
    const day = now.toLocaleDateString("en-US", {
      month: "short", day: "numeric",
    });
    return `Daily ${day}`;
  }
  if (request.mode === "endless") return "Endless";
  return `L${request.level}`;
}

export function shareText(request: RunRequest, result: RunResult): string {
  const url = challengeUrl(request, result);
  const label = modeLabel(request, result);
  const metres = Math.floor(result.distanceMetres);
  if (result.finished) {
    const stars = result.stars > 0
      ? `, ${result.stars} stars` : "";
    return `VERGE Sprite ${label} complete: ${result.score} pts, `
      + `${metres}m${stars}. `
      + `Same ridge, beat me: ${url}`;
  }
  return `VERGE Sprite ${label}: ${result.score} pts, ${metres}m, `
    + `fell at turn ${result.fallTurn}. `
    + `Same ridge, beat me: ${url}`;
}

// Council virality P0: a score with no image does not travel.
// Render a 1200x630 card from the run and share it as a file
// where the platform supports it; text stays the fallback.
export function shareCardDataUrl(
  request: RunRequest, result: RunResult,
): string | null {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 630;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const sky = ctx.createLinearGradient(0, 0, 0, 630);
    sky.addColorStop(0, "#bfe3f2");
    sky.addColorStop(0.45, "#6fb3d9");
    sky.addColorStop(1, "#1f8fa8");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1200, 630);
    // Zigzag road diagonal.
    ctx.strokeStyle = "#e8a33d";
    ctx.lineWidth = 118;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-40, 560);
    ctx.lineTo(360, 360);
    ctx.lineTo(620, 470);
    ctx.lineTo(900, 250);
    ctx.lineTo(1240, 330);
    ctx.stroke();
    ctx.strokeStyle = "#33414f";
    ctx.lineWidth = 92;
    ctx.stroke();
    ctx.fillStyle = "#ffe27a";
    for (const [x, y] of [[360, 360], [620, 470], [900, 250]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-17, -17, 34, 34);
      ctx.restore();
    }
    // Cookie hero, right side, grounded on the road diagonal.
    if (shareHeroImage && shareHeroImage.complete
      && shareHeroImage.naturalWidth > 0) {
      const heroH = 430;
      const heroW = heroH
        * shareHeroImage.naturalWidth
        / shareHeroImage.naturalHeight;
      ctx.drawImage(shareHeroImage,
        1200 - heroW - 36, 630 - heroH - 8, heroW, heroH);
    }
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 92px system-ui, sans-serif";
    ctx.fillText("VERGE Sprite", 56, 128);
    ctx.font = "600 40px system-ui, sans-serif";
    ctx.fillText("Tap to turn. Ride the edge.", 58, 186);
    ctx.font = "900 150px system-ui, sans-serif";
    ctx.fillText(String(result.score), 56, 520);
    ctx.font = "700 44px system-ui, sans-serif";
    const label = modeLabel(request, result);
    const metres = Math.floor(result.distanceMetres);
    const stars = result.stars > 0
      ? ` · ${result.stars} stars` : "";
    ctx.fillText(
      `pts · ${label} · ${metres}m${stars}`,
      58, 578);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

async function shareCard(
  request: RunRequest, result: RunResult,
): Promise<File | null> {
  const dataUrl = shareCardDataUrl(request, result);
  if (!dataUrl) return null;
  try {
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], "verge-sprite-run.png",
      { type: "image/png" });
  } catch {
    return null;
  }
}

export async function shareRun(
  request: RunRequest,
  result: RunResult,
): Promise<"shared" | "copied" | "failed"> {
  const text = shareText(request, result);
  try {
    if (navigator.share) {
      const card = await shareCard(request, result);
      if (card && navigator.canShare?.({ files: [card] })) {
        await navigator.share(
          { title: "VERGE Sprite", text, files: [card] });
      } else {
        await navigator.share({ title: "VERGE Sprite", text });
      }
      return "shared";
    }
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return "shared";
    }
    try {
      await navigator.clipboard.writeText(text);
      return "copied";
    } catch {
      return "failed";
    }
  }
}
