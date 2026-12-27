// Characters boundary: boy + animals as composed Pixi views,
// universal facing rule, catalogue/gait data, pixel sprites.
export { SPRITE_FACING, facingForVector, applyFacing, facingScaleX } from "./facing";
export type { FacingState } from "./facing";
export { ANIMALS, GAIT } from "./catalog";
export type { AnimalDef, AnimalRuntime, Gait } from "./catalog";
export { PIXEL_MAPS, makePixelSprites } from "./pixelSprites";
export { createBoyView } from "./components/Boy";
export type { BoyView, BoyToolKind } from "./components/Boy";
export { createAnimalView, animalFrameName } from "./components/Animal";
export type { AnimalView, AnimalViewProps, AnimalPose } from "./components/Animal";
export { createDogView } from "./components/Dog";

// Orchestration modules extracted from legacy main.ts (b20261226-30):
// register functions on BloomContext, init in order, destroy listeners.
export { registerBoyController, initBoyController } from "./boyController";
export { registerAnimalController, initAnimalController } from "./animalController";
export { registerAnimalRender, initAnimalRender } from "./animalRender";
