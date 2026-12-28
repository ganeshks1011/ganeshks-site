import "./styles.css";
import { SwellApp, installDebugSurface } from "./app";

// Bootstrap/wiring only; feature modules own the game.
const canvas = document.getElementById("game");
if (!(canvas instanceof HTMLCanvasElement)) {
  throw new Error("missing #game canvas");
}
installDebugSurface(SwellApp.create(canvas));
