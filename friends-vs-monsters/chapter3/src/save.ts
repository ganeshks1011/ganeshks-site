import { LAND_MAX, PET_ORDER, SAVE_KEY, STAGE_NAMES, type PetId, type StageName } from "./constants";

// Save format is byte-compatible with the v10 vanilla game: same
// localStorage key, same field names. A v10 save loads here and back.
export interface SaveState {
  name: string;
  stage: StageName;
  money: number;
  owned: boolean; // elephant adopted (free)
  pets: PetId[];
  land: number;
  round: number;
  monster: number;
  wonOnce: boolean;
  bankKey: boolean;
  bankBox: boolean;
  bankTools: boolean;
  bankLooted: boolean;
  started: boolean;
  ch2Unlocked: boolean;
  ch2Done: boolean;
  ch2Puzzle: number;
  ch2Lagoon: boolean;
  ch2Pearls: number[];
  ch2Challenges: number;
  ch2Gold: number[];
  ch2MuseumDone: boolean;
  ch2IntroSeen: boolean;
  ch3Step: number;
  ch3Done: boolean;
  ch4Step: number;
  ch4Done: boolean;
}

export function freshSave(): SaveState {
  return {
    name: "", stage: "title", money: 0, owned: false, pets: [], land: 1,
    round: 0, monster: 0, wonOnce: false, bankKey: false, bankBox: false,
    bankTools: false, bankLooted: false, started: false,
    ch2Unlocked: false, ch2Done: false, ch2Puzzle: 0, ch2Lagoon: false,
    ch2Pearls: [], ch2Challenges: 0, ch2Gold: [], ch2MuseumDone: false,
    ch2IntroSeen: false, ch3Step: 0, ch3Done: false,
    ch4Step: 0, ch4Done: false,
  };
}

const clampNumber = (value: unknown, fallback: number, low: number, high: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(high, Math.max(low, parsed)) : fallback;
};

const idList = (value: unknown): number[] =>
  Array.isArray(value)
    ? [...new Set(value.map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 10))]
    : [];

// Self-heal any save from an older build: a malformed field must never
// throw inside the frame loop and freeze movement (v9/v10 lesson).
export function sanitizeSave(raw: Partial<SaveState>): SaveState {
  const save: SaveState = { ...freshSave(), ...raw };
  save.money = Math.floor(clampNumber(save.money, 0, 0, 999999));
  save.land = Math.floor(clampNumber(save.land, 1, 1, LAND_MAX));
  save.round = Math.floor(clampNumber(save.round, 0, 0, 99));
  save.monster = Math.floor(clampNumber(save.monster, 0, 0, 2));
  save.ch2Puzzle = Math.floor(clampNumber(save.ch2Puzzle, 0, 0, 3));
  save.ch2Challenges = Math.floor(clampNumber(save.ch2Challenges, 0, 0, 3));
  save.pets = Array.isArray(save.pets)
    ? [...new Set(save.pets.filter((pet): pet is PetId => PET_ORDER.includes(pet)))]
    : [];
  save.ch2Pearls = idList(save.ch2Pearls);
  save.ch2Gold = idList(save.ch2Gold);
  if (save.bankLooted) save.ch2Unlocked = true;
  if (save.ch2Pearls.length >= 5 && save.ch2Challenges < 1) save.ch2Challenges = 1;
  if (save.ch2Gold.length >= 10) { save.ch2MuseumDone = true; save.ch2Challenges = 3; }
  if (save.ch2MuseumDone) save.ch2Challenges = 3;
  save.ch3Step = Math.floor(clampNumber(save.ch3Step, 0, 0, 11));
  if (save.ch3Done) save.ch3Step = 11;
  if (save.ch3Step > 0 && !save.ch2Done) save.ch2Done = true;
  save.ch4Step = Math.floor(clampNumber(save.ch4Step, 0, 0, 12));
  if (save.ch4Done) save.ch4Step = 12;
  if (!STAGE_NAMES.includes(save.stage)) save.stage = "world";
  if (typeof save.name !== "string") save.name = "";
  return save;
}

export function loadSave(): SaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return sanitizeSave(JSON.parse(raw) as Partial<SaveState>);
  } catch {
    // private mode or corrupt JSON: start fresh, never crash
  }
  return freshSave();
}

export function persistSave(save: SaveState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // storage full/blocked: play on in memory
  }
}

// Restart Chapters 1 and 2: keep the name, reset everything else.
export function restartedSave(current: SaveState): SaveState {
  return { ...freshSave(), name: current.name, stage: "world", started: true };
}
