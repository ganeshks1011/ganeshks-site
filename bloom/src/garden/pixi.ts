// PixiJS v8 entry: named imports only so Vite tree-shakes the rest
// of the engine. app.init uses manageImports:false, so the extension
// modules Bloom actually uses are imported explicitly here:
// graphics, text, tiling sprite, events. No @pixi/ui (HTML HUD) and
// no @pixi/sound (procedural WebAudio music, no audio assets).
import "pixi.js/graphics";
import "pixi.js/text";
import "pixi.js/sprite-tiling";
import "pixi.js/events";
import {
  Application,
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  Texture,
  TilingSprite,
} from "pixi.js";

export const PIXI = {
  Application,
  Assets,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  Texture,
  TilingSprite,
};

export { Assets };
export type { Spritesheet, Texture as PixiTexture } from "pixi.js";
