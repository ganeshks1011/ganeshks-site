// GA4 safety boundary (PR-114): allowlisted events/params only, no
// URL/hash/title/garden-name/save data can pass, consent + opt-out
// gate sending, and the measurement id stays empty so nothing is
// sent. The inline transport in index.html mirrors this allowlist
// (keep both in sync); until an id is set, id='' means dark.
import { track } from "../systems/analytics";

export const GA_MEASUREMENT_ID = "";
export const ANALYTICS_OPT_OUT_KEY = "bloom-analytics";

export type AnalyticsConsent = "unknown" | "granted" | "denied";

export const ALLOWED_EVENTS: ReadonlySet<string> = new Set([
  "session_start", "session_end", "heartbeat", "screen_time",
  "page_view", "analytics_on", "plant", "harvest", "buy_plot",
  "level_up", "level_view", "discovery", "animal_visit", "share",
  "install", "install_prompt", "install_choice", "market",
  "market_rotate", "market_action", "market_tap",
  "pest", "pest_arrived", "pest_cleared", "mode_change",
  "garden_name_open", "garden_named", "garden_create",
  "garden_switch", "garden_duplicate", "garden_delete",
  "garden_delete_undo", "gardens_open", "backup_link", "save_file",
  "load_preview", "load_error", "load_replace", "load_undo",
  "load_new_garden", "postcard_preview", "postcard_download",
  "clear_plot", "clear_plot_undo",
]);

const NUMBER_PARAMS: ReadonlySet<string> = new Set([
  "value", "chain", "cost", "plots", "price", "level", "length",
  "count", "url_length", "qr_modules", "seconds", "visible_seconds",
  "engagement_seconds", "session_seconds",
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
  "how", "pest", "animal", "source", "market",
]);
const SLUG = /^[a-z0-9][a-z0-9 _-]{0,39}$/i;
const FORBIDDEN_VALUE = /[#?]|https?:|#(?:b|backup|visit|v|gift|pollen)=/i;
const MAX_NUMBER = 1e9;
// PR-123 guardrail: session length is not a goal, so time params
// are capped at 10 minutes and heartbeat stops there too (inline
// transport mirrors this). No metric rewards longer sessions.
export const MAX_SESSION_SECONDS = 600;
const SESSION_SECOND_PARAMS: ReadonlySet<string> = new Set([
  "seconds", "visible_seconds", "engagement_seconds",
  "session_seconds",
]);

export type AnalyticsParams = Record<string, number | boolean | string>;
export interface SafeAnalyticsEvent {
  name: string;
  params: AnalyticsParams;
}

export function sanitizeAnalyticsEvent(
  name: string,
  params?: Record<string, unknown>,
): SafeAnalyticsEvent | null {
  if (!ALLOWED_EVENTS.has(name)) return null;
  const clean: AnalyticsParams = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    if (key === "page_path") {
      if (value === "/bloom/") clean.page_path = "/bloom/";
    } else if (NUMBER_PARAMS.has(key)
      && typeof value === "number" && Number.isFinite(value)) {
      const cap = SESSION_SECOND_PARAMS.has(key)
        ? MAX_SESSION_SECONDS : MAX_NUMBER;
      clean[key] = Math.max(0, Math.min(cap, value));
    } else if (BOOLEAN_PARAMS.has(key) && typeof value === "boolean") {
      clean[key] = value;
    } else if (STRING_PARAMS.has(key) && typeof value === "string"
      && SLUG.test(value) && !FORBIDDEN_VALUE.test(value)) {
      clean[key] = value;
    }
    // Anything else is dropped, never forwarded.
  }
  return { name, params: clean };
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

/** Sending needs an id AND explicit consent; today id is empty. */
export function canSendAnalytics(input: {
  measurementId: string;
  consent: AnalyticsConsent;
  dev: boolean;
}): boolean {
  return input.measurementId.length > 0
    && input.consent === "granted" && !input.dev;
}

function browserConsent(): AnalyticsConsent {
  try {
    return readAnalyticsConsent({
      get: (key) => localStorage.getItem(key),
      set: (key, value) => localStorage.setItem(key, value),
    });
  } catch {
    return "denied"; // storage denied: treat as no consent
  }
}

/**
 * Track through the allowlist. Denied consent drops the event.
 * With GA_MEASUREMENT_ID empty the bridge only queues locally and
 * nothing leaves the device.
 */
export function trackSafely(
  name: string,
  params?: Record<string, unknown>,
): boolean {
  if (browserConsent() === "denied") return false;
  const event = sanitizeAnalyticsEvent(name, params);
  if (!event) return false;
  track(event.name, event.params);
  return true;
}
