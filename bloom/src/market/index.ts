// Market + pests boundary: one-plant deal events, pest yield cuts
// with ecological deterrents. Deterministic from clock + state.
export interface MarketOffer {
  crop: string;
  kind: "seed-discount" | "ripe-premium";
  percent: number;
  endsAt: number;
}
export type PestKind = "rodent" | "aphid" | "bird" | "snail" | "boar";
