import "./styles.css";
import { SwellApp, installDebugSurface } from "./app";

// Bootstrap/wiring only; feature modules own the game.
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("selectstart", (e) => e.preventDefault());
const canvas = document.getElementById("game");
const hudCanvas = document.getElementById("hud");
if (!(canvas instanceof HTMLCanvasElement) || !(hudCanvas instanceof HTMLCanvasElement)) {
  throw new Error("missing #game or #hud canvas");
}
installDebugSurface(SwellApp.create(canvas, hudCanvas));
