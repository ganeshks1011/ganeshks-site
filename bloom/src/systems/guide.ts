// Guided first minute (2026-12-30): harvest -> plant -> water,
// one pulsing target at a time, no modal, no welcome wall. Pure
// step derivation from goal counters; the UI (ui/firstHint) owns
// the ring, copy and skip. Existing saves never enter: freshState
// stamps guideDone=0, older saves have no field and read as done.

export type GuideStep = "harvest" | "plant" | "water" | "done";

export interface GuideState {
  /** 0 only on gardens created after the guide shipped. */
  guideDone?: number;
  sold: number;
  planted: number;
  bought: number;
  plots: number;
  anyWatered: boolean;
}

export function guideStepFor(state: GuideState): GuideStep {
  if (state.guideDone !== 0) return "done";
  if (state.plots > 9 || state.bought > 0) return "done";
  if (state.sold === 0) return "harvest";
  if (state.planted === 0) return "plant";
  if (!state.anyWatered) return "water";
  return "done";
}

export const GUIDE_COPY: Record<Exclude<GuideStep, "done">, string> = {
  harvest: "Tap to harvest",
  plant: "Tap empty soil",
  water: "Tap a thirsty crop",
};

export const GUIDE_MODE: Record<Exclude<GuideStep, "done">,
  "harvest" | "sow" | "water"> = {
  harvest: "harvest",
  plant: "sow",
  water: "water",
};
