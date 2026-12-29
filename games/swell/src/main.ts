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
void document.fonts?.load('700 76px Quicksand');
installDebugSurface(SwellApp.create(canvas, hudCanvas));
