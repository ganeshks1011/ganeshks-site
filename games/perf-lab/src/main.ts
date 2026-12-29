import { WebGLRenderer } from "three";
import {
  PerfRig,
  applyShadowTier,
  prefersReducedMotion,
  watchContextLoss,
  watchVisibility,
  type FrameStats,
  type QualityTierId,
} from "../../../shared/three-perf/src/index";
import { BUILD_TAG } from "./config";
import { PerfScene } from "./scene";

// PERF LAB bootstrap: wires the shared three-perf kit to the proof
// scene and HUD. This file is the integration example VERGE/SWELL
// copy: renderer -> PerfRig -> onApply scene toggles -> sampleFrame.

const canvas = document.getElementById("stage") as HTMLCanvasElement;
const renderer = new WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = 2; // PCFSoftShadowMap

const reducedMotion = prefersReducedMotion();
const perfScene = new PerfScene(renderer, reducedMotion);
const vignette = document.getElementById("vignette") as HTMLElement;

let rig: PerfRig;
rig = new PerfRig({
  renderer,
  initialTier: "balanced",
  auto: true,
  onApply: (settings) => {
    applyShadowTier(perfScene.sun, settings);
    perfScene.applyTier(settings);
    // Post pass stand-in: CSS vignette costs a full-screen composite
    // on phones, same shape as a real post pass. Kit toggles it.
    vignette.style.display = settings.postProcessing ? "block" : "none";
    refreshTierButtons();
  },
  onTierChange: () => refreshTierButtons(),
});

function resize(): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  perfScene.camera.aspect = width / height;
  perfScene.camera.updateProjectionMatrix();
  rig.handleResize(width, height);
}
window.addEventListener("resize", resize);
resize();

// --- HUD -------------------------------------------------------------
const el = (id: string): HTMLElement =>
  document.getElementById(id) as HTMLElement;
const autoBtn = el("autoBtn") as HTMLButtonElement;
const tierButtons = Array.from(
  document.querySelectorAll<HTMLButtonElement>(".tierBtn"),
);
const stressInput = el("stress") as HTMLInputElement;
const stressValue = el("stressValue");
const hint = el("hint");

function refreshTierButtons(): void {
  if (!rig) return; // constructor onApply fires before assignment
  autoBtn.classList.toggle("active", rig.isAuto);
  autoBtn.setAttribute("aria-pressed", String(rig.isAuto));
  for (const button of tierButtons) {
    button.classList.toggle(
      "active",
      !rig.isAuto && button.dataset.tier === rig.tier,
    );
  }
  el("tierBadge").textContent = rig.tier.toUpperCase();
}

autoBtn.addEventListener("click", () => {
  rig.setAuto(!rig.isAuto);
  refreshTierButtons();
});
for (const button of tierButtons) {
  button.addEventListener("click", () => {
    rig.setAuto(false);
    rig.setTier(button.dataset.tier as QualityTierId, performance.now());
    refreshTierButtons();
  });
}
stressInput.addEventListener("input", () => {
  if (!hint.hidden) {
    hint.hidden = true;
    localStorage.setItem("perfLabHintSeen", "1");
  }
  const stress = Number(stressInput.value) / 100;
  perfScene.setStress(stress);
  stressValue.textContent = `${stress.toFixed(1)}×`;
});

if (!localStorage.getItem("perfLabHintSeen")) {
  hint.hidden = false;
  hint.addEventListener("click", () => {
    hint.hidden = true;
    localStorage.setItem("perfLabHintSeen", "1");
  });
}

let hudTimer = 0;
function updateHud(stats: FrameStats): void {
  el("fps").textContent = String(stats.fps);
  el("frameMs").textContent =
    stats.frameMs >= 100
      ? String(Math.round(stats.frameMs))
      : stats.frameMs.toFixed(1);
  el("drawCalls").textContent = String(stats.drawCalls);
  el("triangles").textContent =
    stats.triangles >= 1000
      ? `${Math.round(stats.triangles / 1000)}k`
      : String(stats.triangles);
  el("dpr").textContent = stats.pixelRatio.toFixed(2).replace(/0$/, "");
  el("tierBadge").textContent = stats.tier.toUpperCase();
  const status = el("tierStatus");
  if (!rig.isAuto) {
    status.textContent = "LOCKED";
    status.className = "locked";
    el("budgetDot").className = "locked";
  } else if (stats.fps >= 50) {
    status.textContent = "HOLDING";
    status.className = "holding";
    el("budgetDot").className = "";
  } else {
    status.textContent = "DROPPING";
    status.className = "dropping";
    el("budgetDot").className = "over";
  }
}

// --- Lifecycle -------------------------------------------------------
let running = true;
let rafId = 0;
let lastNow = performance.now();

watchVisibility({
  onPause: () => {
    running = false;
    cancelAnimationFrame(rafId);
  },
  onResume: () => {
    if (running) return;
    running = true;
    lastNow = performance.now();
    rafId = requestAnimationFrame(frame);
  },
});

const contextLost = el("contextLost");
watchContextLoss(canvas, {
  onLost: () => {
    contextLost.hidden = false;
    running = false;
    cancelAnimationFrame(rafId);
  },
  onRestored: () => {
    contextLost.hidden = true;
    resize();
    running = true;
    lastNow = performance.now();
    rafId = requestAnimationFrame(frame);
  },
});

function frame(now: number): void {
  if (!running) return;
  rafId = requestAnimationFrame(frame);
  const dt = Math.max(0, Math.min(0.05, (now - lastNow) / 1000));
  lastNow = now;
  perfScene.update(dt);
  renderer.render(perfScene.scene, perfScene.camera);
  rig.sampleFrame(now);
  hudTimer += dt;
  if (hudTimer >= 0.25) {
    hudTimer = 0;
    updateHud(rig.stats());
  }
}
rafId = requestAnimationFrame(frame);
refreshTierButtons();

// E2E / debugging handle (also handy in Safari Web Inspector).
interface PerfLabHandle {
  build: string;
  stats(): FrameStats;
  setTier(tier: QualityTierId): void;
  setAuto(auto: boolean): void;
  setStress(stress: number): void;
}
const handle: PerfLabHandle = {
  build: BUILD_TAG,
  stats: () => rig.stats(),
  setTier: (tier) => {
    rig.setAuto(false);
    rig.setTier(tier, performance.now());
    refreshTierButtons();
  },
  setAuto: (auto) => {
    rig.setAuto(auto);
    refreshTierButtons();
  },
  setStress: (stress) => {
    perfScene.setStress(stress);
    stressInput.value = String(Math.round(stress * 100));
    stressValue.textContent = `${stress.toFixed(1)}×`;
  },
};
(window as unknown as { __perfLab: PerfLabHandle }).__perfLab = handle;
(window as unknown as { __perfLabBuild: string }).__perfLabBuild =
  BUILD_TAG;
