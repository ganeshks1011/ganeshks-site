// Survival Land — Bujji's design (Dec 27, 2026). Chapter 1 sequence:
// airport -> Terminal 3 -> pilot the green plane -> dinosaur island ->
// splash land in water -> swim to Cider Island -> survive 5 days ->
// Clark's house tour -> Anna monster -> picture upstairs -> Anna our
// sister -> back to island, Earth's diamond secret (1885) -> follow
// Anna through the maze -> diamond -> drive our car home -> Mom: park
// tomorrow -> sleep -> Chapter 2 locked teaser.
export type Step =
  | "airport" | "plane" | "swim" | "survive" | "clarkWalk" | "tour"
  | "annaMonster" | "annaSister" | "maze" | "diamond" | "car"
  | "home" | "done";

export interface SaveState {
  schemaVersion: 1;
  step: Step;
  day: number;
  ateToday: boolean;
  done: boolean;
}

export const SAVE_KEY = "survival-land-v1";
export const BUILD_VERSION = 3;

export const OBJECTIVES: Record<Step, string> = {
  airport: "Go to Terminal 3",
  plane: "You are the pilot. Hold GAS. Push MOVE up to climb, down to dive",
  swim: "Splash. Swim to Cider Island",
  survive: "Survive on Cider Island",
  clarkWalk: "Day 5 done. Go to Clark's house",
  tour: "Follow Clark's quick tour",
  annaMonster: "Anna the monster. Find her picture upstairs in Clark's bedroom cabinet",
  annaSister: "Anna is our sister. She drives us back to the island",
  maze: "Follow Anna through the maze. Do not stop",
  diamond: "Take Earth's diamond",
  car: "Drive our car home. Follow the map",
  home: "Mom says park tomorrow. Go to bed and sleep",
  done: "Chapter 1 done. Chapter 2: park tomorrow",
};

export function loadSave(): SaveState {
  const fresh: SaveState = { schemaVersion: 1, step: "airport", day: 1, ateToday: false, done: false };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    const steps: Step[] = ["airport", "plane", "swim", "survive", "clarkWalk", "tour",
      "annaMonster", "annaSister", "maze", "diamond", "car", "home", "done"];
    const parsedStep = steps.includes(parsed.step as Step) ? (parsed.step as Step) : "airport";
    // Part 1 scope (Bujji Dec 27): later steps build after his playtest.
    const part1Steps: Step[] = ["airport", "plane", "swim", "survive", "clarkWalk"];
    return {
      schemaVersion: 1,
      step: part1Steps.includes(parsedStep) ? parsedStep : "survive",
      day: Math.min(5, Math.max(1, parsed.day ?? 1)),
      ateToday: parsed.ateToday === true,
      done: parsed.done === true,
    };
  } catch {
    return fresh;
  }
}

export function storeSave(save: SaveState): void {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* private mode */ }
}

// Frame-loop input, written by HUD/keyboard, read by the scene.
// Raw touch is mandatory (FVM lesson: pointer-only failed Bujji's iPad).
export const input = {
  moveX: 0, // strafe -1..1
  moveZ: 0, // forward -1..1 (positive = forward)
  jumpQueued: false,
  useQueued: false,
  gasHeld: false,
  climbUpHeld: false,
  climbDownHeld: false,
  brakeHeld: false,
  reverseHeld: false,
  cameraYaw: 0,
  cameraPitch: 0,
};

// Mutable world state read by HUD debug/e2e and scenery animation.
export const world = {
  player: { x: 0, y: 0, z: 14 },
  anna: { x: 0, z: 0 },
  speed: 0,
  heading: 0,
  monsters: [] as { x: number; z: number }[],
};
