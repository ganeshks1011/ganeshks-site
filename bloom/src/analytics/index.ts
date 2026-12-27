// Analytics boundary: opt-out, no PII, no garden name, no save data.
// Events are typed; transport is deferred and offline-queued.
export type AnalyticsEvent =
  | "session_start" | "plant" | "harvest" | "buy_plot" | "level_up"
  | "discovery" | "animal_visit" | "share" | "install" | "market" | "pest";
