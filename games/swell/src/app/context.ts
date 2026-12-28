import type { Synth } from "../audio";
import type { GameController } from "../game";
import type { SaveRepository, SaveState } from "../save";

// One typed context boundary wiring the feature modules.
export interface SwellContext {
  game: GameController;
  save: SaveRepository;
  saveState: SaveState;
  synth: Synth;
}

export interface Challenge {
  seed: number | null;
  beatTarget: number | null;
}

// Challenge link format is a compatibility contract: ?s=&beat=
export function parseChallenge(search: string): Challenge {
  const params = new URLSearchParams(search);
  const seed = parseInt(params.get("s") ?? "", 10);
  const beat = parseInt(params.get("beat") ?? "", 10);
  return {
    seed: isNaN(seed) ? null : seed,
    beatTarget: isNaN(beat) ? null : beat,
  };
}

export function randomSeed(random: () => number): number {
  return 1 + Math.floor(random() * 999999);
}
