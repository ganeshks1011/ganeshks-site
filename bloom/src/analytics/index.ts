// Analytics boundary: opt-out, no PII, no garden name, no save data.
// New code tracks via trackSafely (allowlist in safety.ts); the raw
// bridge stays exported for legacy callers until they migrate.
export { track, trackScreen } from "../systems/analytics";
export {
  ALLOWED_EVENTS, ANALYTICS_OPT_OUT_KEY, GA_MEASUREMENT_ID,
  ALLOWED_EVENT_NAMES, MAX_SESSION_SECONDS, canSendAnalytics,
  readAnalyticsConsent, resolveAnalyticsConsent, sanitizeAnalyticsEvent,
  trackSafely, writeAnalyticsConsent,
} from "./safety";
export type {
  AnalyticsConsent, AnalyticsEventName, SafeAnalyticsEvent,
} from "./safety";
