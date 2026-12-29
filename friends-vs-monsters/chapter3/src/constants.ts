// Named constants only. No magic numbers in components (AGENTS.md).
export const GAME_VERSION = 12; // refactor build, shown on title screen
export const SAVE_KEY = "friends-vs-monsters-v1"; // same key as v10: saves carry over

export type StageName =
  | "title" | "world" | "shop" | "fight" | "home" | "inside" | "bank"
  | "island" | "temple" | "chase" | "lagoon" | "museum" | "boss"
  | "snow" | "truck" | "police" | "building"
  | "park" | "clownhouse" | "spaceship" | "malta";

export const STAGE_NAMES: readonly StageName[] = [
  "title", "world", "shop", "fight", "home", "inside", "bank",
  "island", "temple", "chase", "lagoon", "museum", "boss",
  "snow", "truck", "police", "building",
  "park", "clownhouse", "spaceship", "malta",
];

export type PetId = "cat" | "dog" | "owl" | "penguin" | "fish" | "coati" | "dragon";
export const PET_ORDER: readonly PetId[] = ["cat", "dog", "owl", "penguin", "fish", "coati", "dragon"];
export const PET_PRICES: Record<PetId, number> = {
  cat: 10, dog: 25, owl: 50, penguin: 75, fish: 100, coati: 150, dragon: 500,
};
export const PET_LABELS: Record<PetId, string> = {
  cat: "Cat", dog: "Dog", owl: "Owl", penguin: "Penguin",
  fish: "Fish", coati: "Coati", dragon: "Dragon",
};
// Follow formation offsets behind the player (x = side, z = back), metres.
export const PET_FOLLOW_OFFSETS: Record<PetId, readonly [number, number]> = {
  cat: [-1.7, -2.2], dog: [1.8, -2.4], owl: [-2.7, -0.8], penguin: [2.7, -0.7],
  fish: [-3.4, -3.3], coati: [0, -3.8], dragon: [3.5, -3.5],
};
export const PET_FLY_HEIGHT: Partial<Record<PetId, number>> = { owl: 1.15, fish: 1.0, dragon: 1.3 };

export const LAND_PRICES: readonly number[] = [10, 25, 50, 100, 200, 400];
export const LAND_MAX = 6;
export const FIGHT_REWARDS: readonly number[] = [5, 10, 20, 50, 100, 200, 400];
export const MONSTERS_PER_FIGHT = 3;
export const PLAYER_HEARTS = 3;
export const BANK_VAULT_LOOT = 500;
export const POLICE_CATCH_PENALTY = 10;
export const POLICE_ESCAPE_SECONDS = 5;
export const BOSS_MAX_HP = 18;
export const BOSS_WIN_REWARD = 750;
export const BOSS_REPLAY_REWARD = 250;
export const PUZZLE_REWARDS: readonly number[] = [50, 75, 100];
export const PEARL_COUNT = 5;
export const SHELL_COUNT = 5;
export const RACE_GATES = 6;
export const RACE_SECONDS = 75;
export const GOLD_BAR_COUNT = 10;
export const GOLD_BAR_VALUE = 50;
export const WORLD_FIELD_DISTANCE = 44; // metres of path before the field

// Movement feel (kid-forgiving, from v10 lessons).
export const PLAYER_SPEED = 5.6; // m/s
export const PLAYER_JUMP_VELOCITY = 6.4;
export const COYOTE_SECONDS = 0.14;
export const DEEP_WATER_SPEED_FACTOR = 0.52; // slow, NEVER teleport (v10 lesson)
export const INTERACT_RADIUS = 3.4;
export const MAGNET_RADIUS = 3.2;
export const MAGNET_COLLECT_RADIUS = 0.9;

// Safe resume spawn per stage (clear of colliders, v10 lesson).
// Continue must use these, never one fixed spawn for every stage.
export const STAGE_SPAWNS: Record<StageName, readonly [number, number, number]> = {
  title: [0, 1.2, 6], world: [0, 1.2, 6], shop: [0, 1.2, 6],
  fight: [0, 1.2, 8], home: [0, 1.2, 6], inside: [0, 1.2, 4],
  bank: [0, 1.2, 8], island: [0, 1.2, 14], temple: [0, 1.2, 8],
  chase: [0, 1.2, 16], lagoon: [0, 1.2, 12], museum: [0, 1.2, 8],
  boss: [0, 1.2, 10],
  snow: [0, 1.2, 13.6], truck: [0, 1.6, 10], police: [0, 1.2, 10],
  building: [0, 1.2, 12],
  park: [0, 1.2, 11], clownhouse: [0, 1.2, 1.5],
  spaceship: [0, 1.2, 13], malta: [0, 1.2, 14],
};

export const ASSET_BASE = "./assets";
export const MODEL_PATHS = {
  hero: `${ASSET_BASE}/models/hero.glb`,
  elephant: `${ASSET_BASE}/models/animals/elephant.glb`,
  cat: `${ASSET_BASE}/models/animals/cat.glb`,
  dog: `${ASSET_BASE}/models/animals/dog.glb`,
  owl: `${ASSET_BASE}/models/animals/owl.glb`,
  penguin: `${ASSET_BASE}/models/animals/penguin.glb`,
  fish: `${ASSET_BASE}/models/animals/fish.glb`,
  coati: `${ASSET_BASE}/models/animals/coati.glb`,
  dragon: `${ASSET_BASE}/models/animals/dragon.glb`,
  monster: `${ASSET_BASE}/models/monster.glb`,
  police: `${ASSET_BASE}/models/police.glb`,
  house: `${ASSET_BASE}/models/house.glb`,
  tree: `${ASSET_BASE}/models/tree.glb`,
  vault: `${ASSET_BASE}/models/vault.glb`,
  props: `${ASSET_BASE}/models/props.glb`,
  sky: `${ASSET_BASE}/textures/sky.hdr`,
  chapter2Keyart: `${ASSET_BASE}/chapter2-keyart.jpg`,
} as const;
