import { CANONICAL_URL } from "../config";
import type { RunRequest } from "../core";
import type { RunResult } from "../game";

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

export function shareText(request: RunRequest, result: RunResult): string {
  const url = challengeUrl(request, result);
  if (result.finished) {
    return `VERGE L${request.level} complete. ${result.score} pts, `
      + `${result.perfects} Perfects. Beat my ridge: ${url}`;
  }
  const levelLabel = request.mode === "levels"
    ? `L${request.level}`
    : `level ${result.level}`;
  return `VERGE ${levelLabel}. ${result.score} pts, `
    + `${result.perfects} Perfects. I fell at turn ${result.fallTurn}. `
    + `Beat my ridge: ${url}`;
}

export async function shareRun(
  request: RunRequest,
  result: RunResult,
): Promise<"shared" | "copied" | "failed"> {
  const text = shareText(request, result);
  try {
    if (navigator.share) {
      await navigator.share({ title: "VERGE", text });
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
