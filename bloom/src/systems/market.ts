// Market system: one deterministic ambient plant deal per 45-minute
// cycle (20-30 minute deal + gap). Ambient variety only (PR-040):
// no countdown is shown to the player, no urgent state, no
// notification; missing a deal costs nothing. Pure: time, eligible
// crops and the actionable check are passed in; no global state.
import { CROPS } from "../plants/catalog";
export const MARKET_MS = 45 * 60e3;
export type MarketKind = "discount" | "premium";
export interface MarketOffer {
  crop: string; kind: MarketKind; win: number;
  startsAt: number; endsAt: number; dur: number; pct: number;
}
export function marketHash(n: number): number {
  let h = 2166136261;
  const str = "bloom-market-" + n;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function marketOfferAt(now: number, eligible: string[], isActionable: (crop: string, endsAt: number) => boolean): MarketOffer | null {
  const win = Math.floor(now / MARKET_MS);
  const h = marketHash(win);
  const dur = (20 + (h % 11)) * 60e3;
  const startsAt = win * MARKET_MS, endsAt = startsAt + dur;
  if (now >= endsAt || !eligible.length) return null;
  const crop = eligible[h % eligible.length];
  let kind: MarketKind = ((h >> 8) % 2 === 0) ? "discount" : "premium";
  if (kind === "premium" && !isActionable(crop, endsAt)) kind = "discount";
  return { crop, kind, win, startsAt, endsAt, dur, pct: kind === "discount" ? 40 : 50 };
}
/** Internal only (expiry maths/tests); never displayed (PR-040). */
export function marketLeft(offer: MarketOffer | null, now: number): number {
  return Math.max(0, (offer ? offer.endsAt : 0) - now);
}
export function fmtMarketLeft(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
}
export function seedCostFor(key: string, offer: MarketOffer | null): number {
  const crop = CROPS[key];
  if (!crop) return 0;
  return offer && offer.kind === "discount" && offer.crop === key
    ? Math.max(1, Math.round(crop.cost * .6)) : crop.cost;
}
export function marketPremiumFor(key: string, offer: MarketOffer | null): number {
  return offer && offer.kind === "premium" && offer.crop === key ? 50 : 0;
}
/** A harvest never credits less than seed cost + 1 (PR-015), after
 *  market, bonus and pest effects. One floor, shared by preview and
 *  credit paths so they cannot drift apart. */
export function profitFloorFor(key: string): number {
  const crop = CROPS[key];
  return crop ? Math.max(1, crop.cost + 1) : 0;
}
export function sellPriceForCrop(key: string, offer: MarketOffer | null): number {
  const crop = CROPS[key];
  if (!crop) return 0;
  // Preview matches the profit floor credited on harvest (PR-015).
  return Math.max(profitFloorFor(key),
    Math.round(crop.sell * (1 + marketPremiumFor(key, offer) / 100)));
}
