// Animal favours (2026-12-30): pure reward mapping. A favour pays
// free seeds or a seed packet, never coins-first. No expiry exists
// in this system by design: nothing here reads a clock.

export type FavourReward =
  | { kind: "seeds"; plant: string; count: number }
  | { kind: "packet" }
  | { kind: "coins"; amount: number };

export const FAVOUR_FREE_SEED_COUNT = 2;

export function favourReward(
  reward: string, plant: string | undefined,
): FavourReward {
  if (plant && reward.startsWith("Free")) {
    return { kind: "seeds", plant, count: FAVOUR_FREE_SEED_COUNT };
  }
  if (reward.includes("coins")) return { kind: "coins", amount: 25 };
  return { kind: "packet" };
}
