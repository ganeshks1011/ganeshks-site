import "./styles.css";
import { FlipfallApp } from "./app/bootstrap";
import { installDebugSurface } from "./app/debugSurface";

// Bootstrap/wiring only; feature modules own the game.
const root = document.getElementById("app");
if (!root) throw new Error("missing #app");

FlipfallApp.create(root)
  .then((app) => installDebugSurface(app))
  .catch((error: unknown) => {
    console.error("FLIPFALL failed to start", error);
    const note = document.getElementById("readyBest");
    if (note) note.textContent = "Could not start. Please reload.";
  });
