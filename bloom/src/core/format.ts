// Pure formatting helpers. No DOM, storage or Pixi. The only clock
// read is fmtCountdown's default `now`, injectable for tests.
const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const DAY_MS = 24 * 60 * MINUTE_MS;
const WAIT_SECONDS_LIMIT_MS = 90 * SECOND_MS;
const WAIT_MINUTES_LIMIT_MS = 90 * MINUTE_MS;
const WAIT_TOMORROW_LIMIT_MS = 36 * 60 * MINUTE_MS;
const MIN_WAIT_SECONDS = 5;

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
};

export function escapeHTML(value: unknown): string {
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

export function seeded(n: number): number {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export function formatCoins(coins: number): string {
  if (coins >= 999_500) return trimDecimal(Math.round(coins / 100_000) / 10) + "M";
  if (coins >= 10_000) return Math.floor(coins / 1000) + "k";
  if (coins >= 1000) return trimDecimal(Math.floor(coins / 100) / 10) + "k";
  return String(coins);
}

function trimDecimal(value: number): string {
  return value.toFixed(1).replace(".0", "");
}

export function fmtWait(ms: number): string {
  if (ms <= WAIT_SECONDS_LIMIT_MS) {
    const seconds = Math.max(MIN_WAIT_SECONDS, Math.round(ms / SECOND_MS));
    return `in about ${seconds} seconds`;
  }
  if (ms < WAIT_MINUTES_LIMIT_MS) {
    return `in about ${Math.round(ms / MINUTE_MS)} minutes`;
  }
  if (ms < WAIT_TOMORROW_LIMIT_MS) return "tomorrow morning";
  return `in about ${Math.round(ms / DAY_MS)} days`;
}

export function fmtCountdown(
  ms: number, ripeAt?: number, now: number = Date.now(),
): string {
  if (ms <= 0) return "now";
  if (ms > WAIT_TOMORROW_LIMIT_MS && ripeAt) {
    return ripeDayLabel(ripeAt, now);
  }
  const totalSeconds = Math.ceil(ms / SECOND_MS);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours) return `in ${hours}h ${pad(minutes)}m`;
  if (minutes) return `in ${minutes}m ${pad(seconds)}s`;
  return `in ${seconds}s`;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function ripeDayLabel(ripeAt: number, now: number): string {
  const ripe = new Date(ripeAt);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const day = ripe.toDateString() === tomorrow.toDateString()
    ? "tomorrow"
    : ripe.toLocaleDateString(undefined, { weekday: "long" });
  const time = ripe
    .toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    .toLowerCase().replace(" ", "");
  return `${day} ${time}`;
}
