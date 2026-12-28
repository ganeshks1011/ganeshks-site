import { SHARE_URL } from "../config";

export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

export function shareText(score: number, best: number): string {
  return `I scored ${score} on FLIPFALL (best ${best}). One tap, flip gravity, don't die. Beat me:`;
}

export async function shareScore(
  score: number,
  best: number,
): Promise<ShareOutcome> {
  const text = shareText(score, best);
  try {
    if (navigator.share) {
      await navigator.share({ title: "FLIPFALL", text, url: SHARE_URL });
      return "shared";
    }
    await navigator.clipboard.writeText(`${text} ${SHARE_URL}`);
    return "copied";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return "cancelled";
    }
    return "failed";
  }
}
