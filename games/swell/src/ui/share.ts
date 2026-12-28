import type { GameSnapshot } from "../game";

// Share text and challenge link format are compatibility
// contracts, preserved exactly from the original game:
// https://ganeshks.com/games/swell/?s=<seed>&beat=<score>
export function shareText(snapshot: GameSnapshot): string {
  if (!snapshot.death) throw new Error("shareText needs a death");
  const graze =
    snapshot.closestGrazeRun === null
      ? "closest graze none"
      : `closest graze ${snapshot.closestGrazeRun}px`;
  return (
    `SWELL ${snapshot.score}` +
    ` · Gate ${snapshot.death.gate}` +
    ` · x${snapshot.maxTier} max` +
    ` · streak ${snapshot.bestStreakRun}` +
    ` · ${graze}` +
    ` — beat me: https://ganeshks.com/games/swell/?s=${snapshot.seed}` +
    `&beat=${snapshot.score}`
  );
}

export function shareResult(snapshot: GameSnapshot, done: () => void): void {
  const text = shareText(snapshot);
  if (navigator.share) {
    navigator.share({ title: "SWELL", text }).then(done, () => {
      copyToClipboard(text, done);
    });
  } else {
    copyToClipboard(text, done);
  }
}

function copyToClipboard(text: string, done: () => void): void {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(done, () => {
      fallbackCopy(text);
      done();
    });
  } else {
    fallbackCopy(text);
    done();
  }
}

function fallbackCopy(text: string): void {
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  try {
    document.execCommand("copy");
  } catch {
    // Clipboard unavailable; the share line stays on the death card.
  }
  document.body.removeChild(area);
}
