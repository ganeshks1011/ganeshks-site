import { createGame, stepGame, autoDrive, exitLocked, routeGuidance, routeWaypoint, nodeById, type GameState } from "./core/sim";
import { Scene3D } from "./render/scene";
import { TUNING } from "./config/tuning";

const $ = (id: string) => document.getElementById(id)!;
const canvas = $("game") as HTMLCanvasElement;
const scene = new Scene3D(canvas);
let level = Math.min(4, Math.max(0, Number(localStorage.getItem("slipline3d-level") ?? 0) || 0));
let game: GameState = createGame(level, Math.random);
let started = false, paused = false, auto = false;
scene.ensureActors(game);
let msgUntil = 0, lastMsg = "";

// procedural audio: engine + siren, starts on first tap
let audio: { ctx: AudioContext; engine: OscillatorNode; engine2: OscillatorNode; filter: BiquadFilterNode;
  engineGain: GainNode; windGain: GainNode; siren: OscillatorNode; sirenGain: GainNode } | null = null;
function initAudio() {
  if (navigator.webdriver || location.search.includes("noaudio")) return;
  if (audio) { void audio.ctx.resume(); return; }
  try {
    const ctx = new AudioContext();
    const engine = ctx.createOscillator(); engine.type = "sawtooth"; engine.frequency.value = 55;
    const engine2 = ctx.createOscillator(); engine2.type = "square"; engine2.frequency.value = 28;
    const engineGain = ctx.createGain(); engineGain.gain.value = 0;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 520;
    engine.connect(filter); engine2.connect(filter);
    filter.connect(engineGain).connect(ctx.destination); engine.start(); engine2.start();
    // wind / wet-road noise, gain follows speed
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const wind = ctx.createBufferSource(); wind.buffer = noiseBuf; wind.loop = true;
    const windFilter = ctx.createBiquadFilter(); windFilter.type = "bandpass"; windFilter.frequency.value = 900;
    const windGain = ctx.createGain(); windGain.gain.value = 0;
    wind.connect(windFilter).connect(windGain).connect(ctx.destination); wind.start();
    const siren = ctx.createOscillator(); siren.type = "triangle"; siren.frequency.value = 760;
    const sirenGain = ctx.createGain(); sirenGain.gain.value = 0;
    siren.connect(sirenGain).connect(ctx.destination); siren.start();
    audio = { ctx, engine, engine2, filter, engineGain, windGain, siren, sirenGain };
  } catch { audio = null; }
}
function startRun() {
  initAudio();
  game = createGame(level, Math.random);
  game.auto = auto;
  scene.introT = 0;
  started = true; paused = false; scene.homeOcclude = false;
  $("home").classList.add("hidden");
  $("result").classList.add("hidden");
  $("hud").classList.remove("hidden");
}
$("startBtn").addEventListener("click", startRun);
$("retryBtn").addEventListener("click", startRun);
$("nextBtn").addEventListener("click", () => {
  if (game.phase === "escaped") {
    level = Math.min(4, level + 1);
    localStorage.setItem("slipline3d-level", String(level));
  }
  startRun();
});
$("autoBtn").addEventListener("click", () => {
  auto = !auto;
  $("autoBtn").textContent = `AUTO: ${auto ? "ON" : "OFF"}`;
});
function syncMirrorRect() {
  const r = $("mirrorFrame").getBoundingClientRect();
  scene.mirrorRect = { x: r.x, y: r.y, w: r.width, h: r.height };
}
$("mirrorBtn").addEventListener("click", () => {
  scene.mirrorEnabled = !scene.mirrorEnabled;
  ($("mirrorBtn") as HTMLElement).style.opacity = scene.mirrorEnabled ? "1" : "0.45";
});
$("pauseBtn").addEventListener("click", () => { paused = !paused; $("pauseBtn").textContent = paused ? "▶" : "❚❚"; });

// Hold-halves steering: hold left half = steer left, right half = steer
// right, release = straighten. Auto-accelerate. Brake/nitro are hold
// buttons above the halves (both halves held also brakes). No swipe.
const heldPointers = new Map<number, "left" | "right">();
const keys = new Set<string>();
let brakeHeld = false, nitroHeld = false;
function applyInput() {
  if (auto) return;
  const sides = new Set(heldPointers.values());
  const left = sides.has("left") || keys.has("left");
  const right = sides.has("right") || keys.has("right");
  game.input.steer = left && right ? 0 : left ? 1 : right ? -1 : 0;
  game.input.brake = brakeHeld || keys.has("brake") || (left && right && heldPointers.size >= 2);
  game.input.nitro = nitroHeld || keys.has("nitro");
  $("steerL").classList.toggle("on", left);
  $("steerR").classList.toggle("on", right);
  $("brakeBtn").classList.toggle("on", game.input.brake);
  $("nitroBtn").classList.toggle("on", game.input.nitro);
}
addEventListener("pointerdown", (e) => {
  if (!started || game.phase !== "playing") return;
  if ((e.target as HTMLElement).closest("button")) return;
  heldPointers.set(e.pointerId, e.clientX < innerWidth / 2 ? "left" : "right");
  applyInput();
});
for (const ev of ["pointerup", "pointercancel"] as const)
  addEventListener(ev, (e) => { heldPointers.delete(e.pointerId); applyInput(); });
for (const [id, set] of [["brakeBtn", (v: boolean) => brakeHeld = v],
  ["nitroBtn", (v: boolean) => nitroHeld = v]] as const) {
  const el = $(id);
  el.addEventListener("pointerdown", (e) => { e.preventDefault(); set(true); applyInput(); });
  for (const ev of ["pointerup", "pointercancel", "pointerleave"] as const)
    el.addEventListener(ev, () => { set(false); applyInput(); });
}
addEventListener("keydown", (e) => {
  if (!started) { if (e.key === "Enter" || e.key === " ") startRun(); return; }
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") keys.add("left");
  else if (k === "arrowright" || k === "d") keys.add("right");
  else if (k === " ") keys.add("brake");
  else if (k === "shift") keys.add("nitro");
  else if (k === "p" || k === "escape") $("pauseBtn").click();
  else return;
  e.preventDefault(); applyInput();
});
addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "arrowleft" || k === "a") keys.delete("left");
  else if (k === "arrowright" || k === "d") keys.delete("right");
  else if (k === " ") keys.delete("brake");
  else if (k === "shift") keys.delete("nitro");
  applyInput();
});
addEventListener("resize", () => { scene.resize(); syncMirrorRect(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && started) paused = true; });

const arrows = { left: "⬅", right: "➡", straight: "⬆", uturn: "⬇" } as const;
function updateHud(now: number) {
  const exit = nodeById.get(game.exitId)!;
  const exitDist = Math.round(Math.hypot(exit.x - game.player.x, exit.y - game.player.y));
  $("levelPill").textContent = `SEATTLE L${level + 1}`;
  const pill = $("statePill");
  const state = game.spotted ? "CHASE" : game.eye > 0.05 ? "SEEN" : game.searching ? "SEARCHING" : "CLEAR";
  const bearing = Math.atan2(exit.y - game.player.y, exit.x - game.player.x) - game.player.heading;
  const arrows8 = ["⬆", "⬉", "⬅", "⬋", "⬇", "⬊", "➡", "⬈"];
  const sector = ((Math.round(bearing / (Math.PI / 4)) % 8) + 8) % 8;
  pill.textContent = `${state} EXIT ${arrows8[sector]}${exitLocked(game) ? "🔒" : ""} ${exitDist}m`;
  pill.className = `pill ${game.spotted ? "chase" : state === "CLEAR" ? "clear" : "seen"}`;
  ($("eyeFill") as HTMLElement).style.width = `${game.eye * 100}%`;
  ($("bustFill") as HTMLElement).style.width = `${game.bust * 100}%`;
  const intro = game.phase === "intro";
  pill.style.display = intro ? "none" : "";
  ($("street") as HTMLElement).style.display = intro ? "none" : "";
  (document.querySelector(".meters") as HTMLElement).style.display =
    intro || (game.eye < 0.02 && game.bust < 0.02) ? "none" : "";
  for (const id of ["steerL", "steerR", "brakeBtn", "nitroBtn"])
    ($(id) as HTMLElement).style.display = game.phase === "playing" ? "block" : "none";
  ($("nitroFill") as HTMLElement).style.width = `${game.nitro * 100}%`;
  ($("pauseBtn") as HTMLElement).style.display = intro ? "none" : "";
  ($("mirrorBtn") as HTMLElement).style.display = intro ? "none" : "";
  ($("speedo") as HTMLElement).style.display = intro ? "none" : "";
  $("street").textContent = game.player.street || "Seattle";
  $("speed").textContent = String(Math.round(game.player.speed * 3.6));
  const guide = game.phase === "playing" ? routeGuidance(game) : null;
  const wp = game.phase === "playing" ? routeWaypoint(game) : null;
  const wpDist = wp ? Math.round(Math.hypot(wp.x - game.player.x, wp.y - game.player.y)) : 0;
  const queueEl = $("queue") as HTMLElement;
  queueEl.textContent = guide && wpDist > 24 ? `${guide.turn === "straight" ? "⬆" : arrows[guide.turn]} TURN ${wpDist}m` : "";
  queueEl.className = guide && guide.turn !== "straight" && wpDist < 70 ? "suggest warn" : "suggest";
  queueEl.style.display = queueEl.textContent ? "" : "none";
  const introExit = $("introExit") as HTMLElement;
  introExit.style.display = intro ? "block" : "none";
  if (intro) introExit.textContent = `EXIT ${exitDist}m`;
  const nearestCop = game.police.reduce((best, c) =>
    Math.hypot(game.player.x - c.x, game.player.y - c.y) <
    Math.hypot(game.player.x - best.x, game.player.y - best.y) ? c : best, game.police[0]!);
  const copDist = Math.round(Math.hypot(game.player.x - nearestCop.x, game.player.y - nearestCop.y));
  const copRel = Math.atan2(nearestCop.y - game.player.y, nearestCop.x - game.player.x) - game.player.heading;
  const copArrows = ["⬆", "⬉", "⬅", "⬋", "⬇", "⬊", "➡", "⬈"];
  const copSector = ((Math.round(copRel / (Math.PI / 4)) % 8) + 8) % 8;
  const mirror = $("mirrorFrame") as HTMLElement;
  const showMirror = game.phase === "playing" && scene.mirrorEnabled && (game.spotted || game.searching || copDist < 120);
  mirror.style.display = showMirror ? "block" : "none";
  scene.mirrorVisible = showMirror;
  syncMirrorRect();
  const showHold = game.phase === "playing" && game.time < 3.5 && !auto;
  for (const id of ["holdL", "holdR"])
    ($(id) as HTMLElement).style.display = showHold ? "flex" : "none";
  const pins = intro ? scene.pinScreen(game) : null;
  for (const [id, pt] of [["youPin", pins?.you], ["exitPin", pins?.exit]] as const) {
    const el = $(id) as HTMLElement;
    el.style.display = pt ? "block" : "none";
    if (pt) { el.style.left = `${pt.x}px`; el.style.top = `${pt.y}px`; }
  }
  if (showMirror) { mirror.classList.toggle("threat", game.spotted);
    $("mirrorTag").textContent = `🚔 ${copDist}m`;
    syncMirrorRect(); }
  const threat = $("threat") as HTMLElement;
  const showThreat = game.phase === "playing" && (game.spotted || game.searching || copDist < 120);
  threat.style.display = showThreat ? "block" : "none";
  if (showThreat) threat.textContent = `🚔 ${copArrows[copSector]} ${copDist}m`;
  if (game.message && game.message !== lastMsg) { lastMsg = game.message; msgUntil = now + 1400; $("msg").textContent = game.message; }
  ($("msg") as HTMLElement).style.opacity = now < msgUntil ? "1" : "0";
  ($("wash") as HTMLElement).style.opacity = game.spotted ? String(0.08 + Math.sin(now / 70) * 0.05) : "0";
  ($("vignette") as HTMLElement).style.opacity =
    String(0.55 + Math.min(0.45, (game.player.speed / TUNING.playerCruise) * 0.45));
}
function showResult() {
  $("resultTitle").textContent = game.phase === "escaped" ? "ESCAPED 🏁" : "BUSTED 🚔";
  $("nextBtn").textContent = game.phase === "escaped" ? (level >= 4 ? "PLAY AGAIN" : "NEXT LEVEL") : "TRY AGAIN";
  $("resultStats").innerHTML =
    `Score <b>${Math.round(game.score)}</b> · Time ${game.time.toFixed(1)}s<br>` +
    `Spotted ×${game.spottedCount} · Near misses ×${game.nearMisses}<br>` +
    (game.phase === "escaped" ? "No citation issued." : "Seattle Police Department · King County");
  $("result").classList.remove("hidden");
}
let last = performance.now(), fpsCount = 0, fpsAt = last, resultShown = false;
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  fpsCount++;
  if (now - fpsAt > 1000) {
    scene.fps = fpsCount; fpsCount = 0; fpsAt = now;
    if (location.search.includes("fps")) $("fps").textContent = `${scene.fps} fps`;
    // fps governor: heavy fakes first, then resolution, mirror last
    if (started && scene.fps >= 8 && scene.fps < 27 && scene.effectsOn)
      scene.setEffects(false);
    else if (started && scene.fps > 0 && scene.fps < 24 && scene.renderer.getPixelRatio() > 1)
      scene.setPixelRatio(Math.max(1, scene.renderer.getPixelRatio() - 0.25));
    else if (started && scene.fps >= 6 && scene.fps < 22 && scene.mirrorEnabled) {
      scene.mirrorEnabled = false; // perf guard: mirror is first to go
      ($("mirrorBtn") as HTMLElement).style.opacity = "0.45";
    }
  }
  if (!started) {
    // home: slow orbit over whole city
    scene.render(game, 0);
    const p = game.player;
    scene.homeOcclude = true;
    if (scene.camMode === "iso") scene.frameIso(p.x + 34, p.y - 34, 178);
    else {
      const sway = Math.sin(now / 4200) * 4;
      scene.chaseCam.position.set(p.x - Math.cos(p.heading) * 19 - Math.sin(p.heading) * sway * 0.6,
        7.4, -(p.y - Math.sin(p.heading) * 19 + Math.cos(p.heading) * sway * 0.6));
      scene.chaseCam.lookAt(p.x + Math.cos(p.heading) * 9, 1.6, -(p.y + Math.sin(p.heading) * 9));
    }
    scene.playerPin.visible = false;
    scene.routeLine.visible = false;
    scene.introDim.visible = false;
    scene.updateOcclusion(game);
    scene.renderer.render(scene.scene, scene.camera);
    return;
  }
  if (!paused) {
    if (game.phase === "intro") {
      scene.render(game, dt);
      if (scene.introT >= 1) { game.phase = "playing"; game.message = "GO"; }
    } else {
      autoDrive(game);
      stepGame(game, dt, Math.random);
      scene.render(game, dt);
      if ((game.phase === "escaped" || game.phase === "busted") && !resultShown) {
        resultShown = true; showResult();
      }
      if (game.phase === "playing") resultShown = false;
    }
  }
  updateHud(now);
  if (audio) {
    const speedRatio = game.player.speed / TUNING.playerCruise;
    audio.engine.frequency.value = 52 + speedRatio * 128;
    audio.engine2.frequency.value = 26 + speedRatio * 64;
    audio.filter.frequency.value = 420 + speedRatio * 900;
    audio.engineGain.gain.value = game.phase === "playing" ? 0.026 + speedRatio * 0.032 : 0;
    audio.windGain.gain.value = game.phase === "playing" ? speedRatio * speedRatio * 0.045 : 0;
    const nearest = Math.min(...game.police.map((c) => Math.hypot(game.player.x - c.x, game.player.y - c.y)));
    const sirenVol = game.spotted ? 0.05 : Math.max(0, 0.035 * (1 - nearest / TUNING.sirenRadius));
    audio.sirenGain.gain.value = game.phase === "playing" ? sirenVol : 0;
    audio.siren.frequency.value = nearest < 70
      ? 900 + Math.sin(now / 90) * 320 // yelp when close
      : 720 + Math.sin(now / 240) * 190; // wail at distance
  }
}
requestAnimationFrame(frame);
// test hooks
(window as unknown as { __SLIP3D__: unknown }).__SLIP3D__ = {
  start: startRun, get game() { return game; }, scene,
  setSteer: (v: -1 | 0 | 1) => { game.input.steer = v; },
  setBrake: (v: boolean) => { game.input.brake = v; },
  setNitro: (v: boolean) => { game.input.nitro = v; },
  setAuto: (v: boolean) => { auto = v; game.auto = v; },
};
