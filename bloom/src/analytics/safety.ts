// GA4 safety boundary (PR-114/122): allowlisted events/params only,
// no URL/hash/title/garden-name/save data can pass. OD-2 decided
// 2026-12-27: separate ganeshks.com property/stream (not codevu).
// The inline transport in index.html mirrors this allowlist and ID
// (keep both in sync); opt-out/GPC/dev gate sending there.
import { track } from "../systems/index";

export const GA_MEASUREMENT_ID = "G-6DCMK9BP98";
export const ANALYTICS_OPT_OUT_KEY = "bloom-analytics";

export type AnalyticsConsent = "unknown" | "granted" | "denied";

// PR-122/123: no heartbeat/screen_time/session_end events and no
// session-length params. Session length is not a goal, and a 30s
// heartbeat would evict loop events from the offline queue.
export const ALLOWED_EVENT_NAMES = [
  "session_start", "page_view", "analytics_on", "plant", "harvest", "buy_plot",
  "level_up", "level_view", "discovery", "animal_visit", "share",
  "install", "install_prompt", "install_choice", "market",
  "market_rotate", "market_action", "market_tap",
  "pest", "pest_arrived", "pest_cleared", "mode_change",
  "garden_name_open", "garden_named", "garden_create",
  "garden_switch", "garden_duplicate", "garden_delete",
  "garden_delete_undo", "gardens_open", "backup_link", "save_file",
  "load_preview", "load_error", "load_replace", "load_undo",
  "load_new_garden", "postcard_preview", "postcard_download",
  "clear_plot", "clear_plot_undo", "sakura_grew",
] as const;
export type AnalyticsEventName = typeof ALLOWED_EVENT_NAMES[number];
export const ALLOWED_EVENTS: ReadonlySet<string> =
  new Set(ALLOWED_EVENT_NAMES);

const NUMBER_PARAMS: ReadonlySet<string> = new Set([
  "value", "chain", "cost", "plots", "price", "level", "length",
  "count", "url_length", "qr_modules",
]);
const BOOLEAN_PARAMS: ReadonlySet<string> = new Set([
  "major", "manual", "on", "compressed", "qr", "standalone",
  "returning", "is_default",
]);
// Enum-like strings only: short slugs, never free text. Keys that
// could carry a garden name, page title, URL or hash are absent on
// purpose (name, title, page_title, url, page_location, hash,
// garden_name, source_file, ...), so they are dropped.
const STRING_PARAMS: ReadonlySet<string> = new Set([
  "crop", "kind", "mode", "type", "screen", "outcome", "method",
  "how", "pest", "animal", "source", "market", "stage",
]);
const SLUG = /^[a-z0-9][a-z0-9 _-]{0,39}$/i;
const FORBIDDEN_VALUE = /[#?]|https?:|#(?:b|backup|visit|v|gift|pollen)=/i;
const MAX_NUMBER = 1e9;
// Kept for callers/tests that referenced the old cap; session-time
// params are now dropped outright, which is stricter than capping.
export const MAX_SESSION_SECONDS = 600;

export type AnalyticsParams = Record<string, number | boolean | string>;
export interface SafeAnalyticsEvent {
  name: AnalyticsEventName;
  params: AnalyticsParams;
}

export function sanitizeAnalyticsEvent(
  name: string,
  params?: Record<string, unknown>,
): SafeAnalyticsEvent | null {
  if (!ALLOWED_EVENTS.has(name)) return null;
  const eventName = name as AnalyticsEventName;
  const clean: AnalyticsParams = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    if (key === "page_path") {
      if (value === "/bloom/") clean.page_path = "/bloom/";
    } else if (NUMBER_PARAMS.has(key)
      && typeof value === "number" && Number.isFinite(value)) {
      clean[key] = Math.max(0, Math.min(MAX_NUMBER, value));
    } else if (BOOLEAN_PARAMS.has(key) && typeof value === "boolean") {
      clean[key] = value;
    } else if (STRING_PARAMS.has(key) && typeof value === "string"
      && SLUG.test(value) && !FORBIDDEN_VALUE.test(value)) {
      clean[key] = value;
    }
    // Anything else is dropped, never forwarded.
  }
  return { name: eventName, params: clean };
}

export interface ConsentStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

export function readAnalyticsConsent(
  storage: ConsentStorage,
): AnalyticsConsent {
  const value = storage.get(ANALYTICS_OPT_OUT_KEY);
  if (value === "off") return "denied";
  if (value === "on") return "granted";
  return "unknown";
}

export function writeAnalyticsConsent(
  storage: ConsentStorage,
  consent: AnalyticsConsent,
): void {
  if (consent === "unknown") return;
  storage.set(ANALYTICS_OPT_OUT_KEY, consent === "denied" ? "off" : "on");
}

/**
 * GPC is an opt-out signal: it denies unless the player has
 * explicitly granted consent in the menu (stored "on").
 */
export function resolveAnalyticsConsent(
  storage: ConsentStorage,
  globalPrivacyControl: boolean,
): AnalyticsConsent {
  const stored = readAnalyticsConsent(storage);
  if (globalPrivacyControl && stored !== "granted") return "denied";
  return stored;
}

/**
 * Strict helper for explicit-consent contexts. The shipped menu
 * model is opt-out (unknown = on, denied/GPC = off), enforced by
 * the inline transport; this helper stays stricter for callers
 * that need granted-only sending.
 */
export function canSendAnalytics(input: {
  measurementId: string;
  consent: AnalyticsConsent;
  dev: boolean;
  globalPrivacyControl?: boolean;
}): boolean {
  if (input.globalPrivacyControl && input.consent !== "granted") {
    return false;
  }
  return input.measurementId.length > 0
    && input.consent === "granted" && !input.dev;
}

function browserConsent(): AnalyticsConsent {
  const gpc = (navigator as { globalPrivacyControl?: boolean })
    .globalPrivacyControl === true;
  try {
    return resolveAnalyticsConsent({
      get: (key) => localStorage.getItem(key),
      set: (key, value) => localStorage.setItem(key, value),
    }, gpc);
  } catch {
    return "denied"; // storage denied: treat as no consent
  }
}

/**
 * Track through the allowlist. Denied consent (opt-out or GPC
 * without explicit menu grant) drops the event before transport.
 */
export function trackSafely(
  name: AnalyticsEventName,
  params?: Record<string, unknown>,
): boolean {
  if (browserConsent() === "denied") return false;
  const event = sanitizeAnalyticsEvent(name, params);
  if (!event) return false;
  track(event.name, event.params);
  return true;
}
