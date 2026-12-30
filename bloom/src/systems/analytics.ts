// Analytics boundary: typed events, opt-out, no PII, no garden name,
// no save data. Transport lives in the inline loader (index.html);
// with no GA4 ID configured events queue locally and nothing is sent.
export type AnalyticsEventName =
  | "session_start" | "plant" | "harvest" | "buy_plot" | "level_up"
  | "discovery" | "animal_visit" | "share" | "install" | "market" | "pest"
  | (string & {});
interface AnalyticsBridge {
  track?: (name: string, params?: Record<string, unknown>) => void;
  screen?: (name: string) => void;
}
// Installed by the inline loader in index.html.
declare global {
  interface Window {
    __bloomAnalytics?: AnalyticsBridge;
    trackScreen?: (name: string) => void;
  }
}
function bridge(): AnalyticsBridge | undefined {
  const w = window;
  return { track: w.__bloomAnalytics?.track, screen: w.trackScreen };
}
export function track(name: AnalyticsEventName, params?: Record<string, unknown>): void {
  // Dev-fast sessions send zero game analytics (PR-017); the inline
  // page-view exclusion lives in index.html.
  try {
    if (localStorage.getItem("bloom-dev") === "1") return;
  } catch { /* storage unavailable: fall through to the bridge */ }
  try { bridge()?.track?.(name, params); } catch { /* analytics never breaks play */ }
}
export function trackScreen(name: string): void {
  try { bridge()?.screen?.(name); } catch { /* ignore */ }
}
