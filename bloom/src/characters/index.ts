// Characters boundary: boy + animals as composed Pixi views
// (subclasses of CharacterViewBase), universal facing rule,
// catalogue/gait data, pixel sprites, pure attraction/obstacle/
// movement rules and the animal controller. See AGENTS.md here.
export { SPRITE_FACING, facingForVector, applyFacing, facingScaleX } from "./facing";
export type { FacingState } from "./facing";
export { ANIMALS, GAIT } from "./catalog";
export type {
  AnimalConfig, AnimalDef, AnimalKind, AnimalRuntime, AnimalPresence,
  AnimalActivity, AttractionResult, Obstacle, SignRect, AnimalSpot,
  AnimalPresenceMap, CollisionBody, DecorItem, GardenBounds, Gait,
} from "./types";
export { evaluateAttraction, attractionForCrop, animalMeterText, detectTransition } from "./attraction";
export {
  ObstacleCache, buildObstacles, buildSignRects, hitsEllipse,
  inSignRect, pushOutOfSigns, resolveAnimalPos, DECOR_FOOTPRINTS,
} from "./obstacles";
export { animalPosAt, stepAnimalSpot, readAnimalSpot, activityAt, createAnimalRuntime } from "./movement";
export { PIXEL_MAPS, makePixelSprites } from "./pixelSprites";
export { BoyView, createBoyView, normalizeFace } from "./components/Boy";
export type { BoyToolKind, BoyToolState, FaceDirection } from "./components/Boy";
export {
  AnimalView, DogView, CatView, CoatiView, FrogView, TanukiView,
  RabbitView, DeerView, createAnimalView, animalFrameName,
} from "./components/Animal";
export type { AnimalViewProps, AnimalPose, SpeciesViewProps } from "./components/Animal";
export { createDogView } from "./components/Dog";
export {
  AnimalControllerImpl, createAnimalController,
  registerAnimalController, initAnimalController,
} from "./animalController";
export type { AnimalController } from "./animalController";
export { registerBoyController, initBoyController } from "./boyController";
export { registerAnimalRender, initAnimalRender } from "./animalRender";
