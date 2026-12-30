// Garden rendering boundary (PixiJS): small composed components,
// each props-in / view-out with destroy(). Geometry is pure.
export { ISO, CROP_BASE_Y, gridPoint, cellPoly, cellCentre } from "../geometry";
export type { CellCoord, Point } from "../geometry";
export { PIXI, Assets } from "./pixi";
export { createSpriteMaker } from "./components/SpriteFactory";
export type { TextureRegistry, SpriteMaker } from "./components/SpriteFactory";
export { SoilPlotView, createSoilPlot, BIOME_SOIL } from "./components/SoilPlot";
export type { SoilPlotProps } from "./components/SoilPlot";
export { CropSpriteView, createCropSprite } from "./components/CropSprite";
export type { CropSpriteProps, CropAnimEntry } from "./components/CropSprite";
export { FrontierPlotView, createFrontierPlot } from "./components/FrontierPlot";
export { GardenSignView, createGardenSign, measureGardenSignWidth } from "./components/GardenSign";
export { BuySignView, createBuySign, measureBuySignWidth } from "./components/BuySign";
export { WaterPlotView, createWaterPlot } from "./components/WaterPlot";
export { DecorSpriteView, createDecorSprite } from "./components/DecorSprite";
export {
  createDropletBadge, drawProgressPetals, createRipeGlow,
  createHarvestPips, createPestWarning,
} from "./components/Indicator";

// Orchestration modules extracted from legacy main.ts (b20261226-31):
// register functions on BloomContext, init in order, destroy listeners.
export { BeeView, createBeeView, drawBee } from "./components/BeeView";
export type { BeeViewProps } from "./components/BeeView";
export { DigSpotView, createDigSpotView, drawDigSpot } from "./components/DigSpotView";
export { PostboxView, createPostboxView, drawPostbox, drawMysteryPacket, mysteryQuestion } from "./components/PostboxView";
export type { PostboxViewProps } from "./components/PostboxView";
export { SakuraView, createSakuraView, drawSakura, drawSakuraCanvas } from "./components/SakuraView";
export type { SakuraViewProps } from "./components/SakuraView";
export type { DigSpotViewProps } from "./components/DigSpotView";
export { registerCamera, initCamera } from "./camera";
export { registerGardenRender, initGardenRender } from "./render";
export { registerSceneSync, initSceneSync } from "./sceneSync";
