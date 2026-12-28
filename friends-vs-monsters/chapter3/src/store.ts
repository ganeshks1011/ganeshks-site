import { create } from "zustand";
import type { StageName } from "./constants";
import { loadSave, persistSave, restartedSave, type SaveState } from "./save";

// Deterministic single store. Components read via selectors; the frame
// loop reads via useGameStore.getState(). No other global state.
export interface Interactable {
  id: string;
  label: string;
  action?: string;
  position: readonly [number, number, number];
  radius: number;
  onUse: () => void;
}

interface GameStore {
  save: SaveState;
  stage: StageName;
  objective: string;
  toast: string;
  hearts: number;
  monsterHp: number;
  monsterMaxHp: number;
  counterLabel: string;
  paused: boolean;
  showChapters: boolean;
  confirmRestart: boolean;
  kingSpeech: string;
  spawn: readonly [number, number, number];
  spawnYaw: number;
  interactables: Interactable[];
  nearestInteractable: Interactable | null;

  patchSave: (patch: Partial<SaveState>) => void;
  goToStage: (stage: StageName, spawn: readonly [number, number, number], spawnYaw?: number) => void;
  setObjective: (objective: string) => void;
  showToast: (toast: string) => void;
  setHearts: (hearts: number) => void;
  setMonsterHp: (hp: number, maxHp: number) => void;
  setCounterLabel: (label: string) => void;
  setPaused: (paused: boolean) => void;
  setShowChapters: (show: boolean) => void;
  setConfirmRestart: (confirm: boolean) => void;
  speakKing: (line: string) => void;
  registerInteractables: (list: Interactable[]) => void;
  setNearestInteractable: (item: Interactable | null) => void;
  restartChapters: () => void;
}

const initialSave = loadSave();
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useGameStore = create<GameStore>((set, get) => ({
  save: initialSave,
  stage: "title",
  objective: "",
  toast: "",
  hearts: 3,
  monsterHp: 0,
  monsterMaxHp: 0,
  counterLabel: "",
  paused: false,
  showChapters: false,
  confirmRestart: false,
  kingSpeech: "",
  spawn: [0, 1.2, 6],
  spawnYaw: 0,
  interactables: [],
  nearestInteractable: null,

  patchSave: (patch) => {
    const save = { ...get().save, ...patch };
    persistSave(save);
    set({ save });
  },
  goToStage: (stage, spawn, spawnYaw = 0) => {
    const save = { ...get().save, stage, started: true };
    persistSave(save);
    set({
      save, stage, spawn: [spawn[0], spawn[1], spawn[2]], spawnYaw, interactables: [], nearestInteractable: null,
      counterLabel: "", kingSpeech: "", paused: false, showChapters: false,
    });
  },
  setObjective: (objective) => set({ objective }),
  showToast: (toast) => {
    set({ toast });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => set({ toast: "" }), 3400);
  },
  setHearts: (hearts) => set({ hearts }),
  setMonsterHp: (monsterHp, monsterMaxHp) => set({ monsterHp, monsterMaxHp }),
  setCounterLabel: (counterLabel) => set({ counterLabel }),
  setPaused: (paused) => set({ paused }),
  setShowChapters: (showChapters) => set({ showChapters }),
  setConfirmRestart: (confirmRestart) => set({ confirmRestart }),
  speakKing: (kingSpeech) => {
    set({ kingSpeech });
    try {
      const utterance = new SpeechSynthesisUtterance(kingSpeech);
      utterance.pitch = 0.35;
      utterance.rate = 0.92;
      speechSynthesis.cancel();
      speechSynthesis.speak(utterance);
    } catch {
      // banner text always shows; voice is a bonus
    }
  },
  registerInteractables: (interactables) => set({ interactables }),
  setNearestInteractable: (nearestInteractable) => {
    if (get().nearestInteractable?.id !== nearestInteractable?.id) set({ nearestInteractable });
  },
  restartChapters: () => {
    const save = restartedSave(get().save);
    persistSave(save);
    set({
      save, stage: "world", spawn: [0, 1.2, 6], spawnYaw: 0,
      confirmRestart: false, paused: false, showChapters: false,
      interactables: [], nearestInteractable: null, counterLabel: "", kingSpeech: "",
    });
  },
}));
