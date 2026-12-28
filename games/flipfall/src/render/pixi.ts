// PixiJS v8 entry: named imports only so Vite tree-shakes the rest
// of the engine, same discipline as bloom/src/garden/pixi.ts.
// app.init uses manageImports:false, so the extension modules used
// here are imported explicitly: graphics, text, events.
// No @pixi/ui (HTML HUD) and no @pixi/sound (procedural WebAudio).
import "pixi.js/graphics";
import "pixi.js/text";
import "pixi.js/events";
import {
  Application,
  Container,
  FillGradient,
  Graphics,
  Text,
} from "pixi.js";

export { Application, Container, FillGradient, Graphics, Text };
