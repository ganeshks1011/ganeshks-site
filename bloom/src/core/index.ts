// Core boundary: pure geometry, types, constants, formatting and
// component contracts. No DOM, no Pixi, no storage, no clock.
export { ISO, CROP_BASE_Y, gridPoint, cellPoly, cellCentre } from "../geometry";
export type { CellCoord, Point } from "../geometry";
export type { Cell, CellType, Stage, CropDef, Camera, SaveState } from "../types";
export { escapeHTML, seeded, formatCoins, fmtWait, fmtCountdown } from "./format";
export type { Component, PixiComponent, ComponentEvents } from "./component";
export {
  Lifecycle, ComponentBase, UIComponentBase, EntityViewBase,
  CharacterViewBase, ControllerBase, normalizeFace,
} from "./base";
export type { FaceDirection, PixiContainer } from "./base";
export { destroyPixiView, destroyPixiChildren, makePixiDestroy } from "./pixiDestroy";
