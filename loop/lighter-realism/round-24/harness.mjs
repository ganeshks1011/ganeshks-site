// Round 24 evidence harness: headless Chromium via CDP.
// Serves games/lighter over local HTTP, captures ?shot= states at
// 390x844 DPR2 (desktop where noted), plays 3 personas, logs console.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const GAME = path.join(HERE, "../../../games/lighter");
const EVID = path.join(HERE, "evidence");
fs.mkdirSync(EVID, { recursive: true });
const CHROME = process.env.HOME +
  "/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell";

const MIME = { ".html": "text/html", ".webp": "image/webp", ".jpg": "image/jpeg" };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  let file = path.join(GAME, url.pathname === "/" ? "index.html" : url.pathname);
  if ((process.env.BLOCK_WEBP && file.endsWith(".webp")) || (process.env.BLOCK_FILE && process.env.BLOCK_FILE.split(",").some(f => file.endsWith(f)))) { res.writeHead(404); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});
await new Promise(r => server.listen(0, r));
const PORT = server.address().port;
const BASE = `http://127.0.0.1:${PORT}/index.html?seed=20261230`;

const chrome = spawn(CHROME, ["--remote-debugging-port=0", "--no-sandbox",
  "--disable-gpu", "--hide-scrollbars", "--mute-audio", "about:blank"],
  { stdio: ["ignore", "pipe", "pipe"] });
const wsUrl = await new Promise((resolve, reject) => {
  let buf = "";
  chrome.stderr.on("data", d => {
    buf += d;
    const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
    if (m) resolve(m[1]);
  });
  setTimeout(() => reject(new Error("no devtools: " + buf.slice(-400))), 15000);
});

const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let msgId = 0;
const pending = new Map();
const consoleMsgs = [];
let sessionId = null;
ws.addEventListener("message", ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === "Runtime.consoleAPICalled")
    consoleMsgs.push(m.params.type + ": " + m.params.args.map(a => a.value ?? a.description ?? "").join(" "));
  if (m.method === "Runtime.exceptionThrown")
    consoleMsgs.push("exception: " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
  if (m.method === "Log.entryAdded" && m.params.entry.level !== "verbose")
    consoleMsgs.push("log/" + m.params.entry.level + ": " + m.params.entry.text);
});
function send(method, params = {}, withSession = true) {
  const id = ++msgId;
  return new Promise(resolve => {
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params, ...(withSession && sessionId ? { sessionId } : {}) }));
  });
}
const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank" }, false);
const att = await send("Target.attachToTarget", { targetId, flatten: true }, false);
sessionId = att.result.sessionId;
await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");

async function evaluate(expr) {
  const r = await send("Runtime.evaluate",
    { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails)
    throw new Error("eval: " + JSON.stringify(r.result.exceptionDetails).slice(0, 500));
  return r.result?.result?.value;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function shot(name, query, { w = 390, h = 844, dpr = 2, wait = 3600, setup = null } = {}) {
  await send("Emulation.setDeviceMetricsOverride",
    { width: w, height: h, deviceScaleFactor: dpr, mobile: w < 600 });
  await send("Page.navigate", { url: BASE + query });
  await sleep(wait);
  if (setup) { await evaluate(setup); await sleep(350); }
  const r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(EVID, name + ".png"), Buffer.from(r.result.data, "base64"));
  console.log("shot", name);
}

const mode = process.argv[2] || "shots";
if (mode === "fix") { await shot("start-390", "", { setup: "window.__lighter.pause()" }); }
if (mode === "fix2") {
  await shot("passive-deck-390", "&shot=passive-deck");
  await shot("cloud-390", "&shot=cloud");
  await shot("approach-desktop", "&shot=approach-mid", { w: 1280, h: 800, dpr: 1 });
  await shot("start-desktop", "", { w: 1280, h: 800, dpr: 1, setup: "window.__lighter.pause()" });
  await shot("countdown-desktop", "&shot=countdown5", { w: 1280, h: 800, dpr: 1 });
}
if (mode === "p2") {
  await shot("approach-near-390", "&shot=approach-near");
  await shot("mid-390", "&shot=mid");
  await shot("start-390", "", { setup: "window.__lighter.pause()" });
  await shot("approach-mid-390", "&shot=approach-mid");
}
if (mode === "quick") {
  await shot("start-390", "", { setup: "window.__lighter.pause()" });
  await shot("countdown-9-390", "&shot=countdown9", { wait: 3400 });
  await shot("countdown-5-390", "&shot=countdown5", { wait: 3400 });
  await shot("countdown-2-390", "&shot=countdown2", { wait: 3400 });
  await shot("end-390", "&shot=end", { wait: 3400 });
  await shot("mid-390", "&shot=mid", { wait: 3400 });
  await shot("hint-390", "&shot=hint", { wait: 3400 });
}
const LABEL_CHECK = `(() => {
  const g = window.__lighter; g.pause();
  const SCALE = Math.max(0.78, Math.min(1.35, Math.min(innerWidth/390, innerHeight/620)));
  const c = document.createElement("canvas").getContext("2d");
  c.font = "800 " + Math.max(11, (innerWidth>=700?13:11)*SCALE) + "px ui-rounded, system-ui, sans-serif";
  const rects = g.state.weights.filter(w=>!w.gone).map(w => {
    const tw = c.measureText(w.label).width + 10;
    return { label: w.label, x: +(w.x + (w._lx||0) - tw/2).toFixed(1),
      y: +(w.y + (21 + (w._ld||0))*SCALE).toFixed(1), w: +tw.toFixed(1), h: 23 };
  });
  const overlaps = [];
  for (let i=0;i<rects.length;i++) for (let j=i+1;j<rects.length;j++) {
    const a=rects[i], b=rects[j];
    const ox = Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
    const oy = Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
    if (ox>0 && oy>0) overlaps.push([a.label,b.label,+ox.toFixed(1),+oy.toFixed(1)]);
  }
  return { rects, overlaps };
})()`;
if (mode === "labels") {
  const checks = {};
  for (const [name, q, w, h, dpr] of [
    ["start-390", "", 390, 844, 2], ["hint-390", "&shot=hint", 390, 844, 2],
    ["start-desktop", "", 1280, 800, 1]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dpr, mobile: w < 600 });
    await send("Page.navigate", { url: BASE + q }); await sleep(3000);
    checks[name] = await evaluate(LABEL_CHECK);
    console.log(name, JSON.stringify(checks[name].overlaps), JSON.stringify(checks[name].rects));
  }
  fs.writeFileSync(path.join(EVID, "label-check.json"), JSON.stringify(checks, null, 2));
}
if (mode === "shots") {
  await shot("start-390", "", { setup: "window.__lighter.pause()" });
  for (const [name, q] of [
    ["approach-far-390", "&shot=approach-far"],
    ["approach-mid-390", "&shot=approach-mid"],
    ["approach-near-390", "&shot=approach-near"],
    ["hint-390", "&shot=hint"], ["liftoff-390", "&shot=liftoff"],
    ["house-390", "&shot=house"], ["mid-390", "&shot=mid"],
    ["story-390", "&shot=story"], ["cloud-390", "&shot=cloud"],
    ["bottom-390", "&shot=bottom"], ["rocket-390", "&shot=rocket"],
    ["arrival-390", "&shot=arrival"],
    ["countdown-9-390", "&shot=countdown9"],
    ["countdown-5-390", "&shot=countdown5"],
    ["countdown-2-390", "&shot=countdown2"],
    ["passive-deck-390", "&shot=passive-deck"],
    ["end-390", "&shot=end"], ["share-fallback-390", "&shot=share"],
    ["share-copy-feedback-390", "&shot=share-copy"],
  ]) await shot(name, q);
  await shot("end-desktop", "&shot=end", { w: 1280, h: 800, dpr: 1 });
  await shot("approach-desktop", "&shot=approach-mid", { w: 1280, h: 800, dpr: 1 });
  await shot("countdown-desktop", "&shot=countdown5", { w: 1280, h: 800, dpr: 1 });
  await shot("start-desktop", "", { w: 1280, h: 800, dpr: 1, setup: "window.__lighter.pause()" });
  // burst strip: 4 hues x t=0.15/0.35/0.7 via stepped sim
  await send("Emulation.setDeviceMetricsOverride",
    { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.navigate", { url: BASE + "&shot=burst" });
  await sleep(2600);
  await evaluate(`(() => {
    const g = window.__lighter, S = g.state;
    g.start(); S.progress = 0.2; S.hintDone = true; S.x = -400;
    for (const w of S.weights) w.gone = true;
    const hues = [38, 350, 278, 174];
    window.__strip = [];
    for (const hue of hues) for (const t of [0.15, 0.35, 0.7]) {
      S.sparks = []; S.smoke = []; S.flashes = []; S.rockets = []; S.burstSprites = [];
      S.golden = []; S.obstacles = []; S.neighbours = []; S.floaters = []; S.glitter = [];
      S.ambientTimer = 999; S.goldenTimer = 999; S.obstacleTimer = 999;
      g.burst("willow", hue, 195, 430, 0.62);
      g.step(t); g.pause();
      window.__strip.push(document.querySelector("canvas").toDataURL("image/png"));
      g.resume();
    }
    return window.__strip.length;
  })()`);
  const strip = await evaluate("window.__strip");
  fs.writeFileSync(path.join(EVID, "burst-cells.json"), JSON.stringify(strip));
  console.log("burst cells", strip.length);
} else if (mode === "cross") {
  await shot("cross-climax-blocked-end", "&shot=end", { wait: 6500 });
  await shot("cross-climax-blocked-countdown", "&shot=countdown2", { wait: 6500 });
  await shot("cross-climax-blocked-passive", "&shot=passive-deck", { wait: 6500 });
} else if (mode === "cross-dest") {
  await shot("cross-dest-blocked-approach", "&shot=approach-mid", { wait: 6500 });
  await shot("cross-dest-blocked-countdown", "&shot=countdown2", { wait: 6500 });
} else if (mode === "guest-blocked") {
  await shot("cross-guest-blocked-countdown", "&shot=countdown2", { wait: 6500 });
} else if (mode === "fallback") {
  await shot("fallback-mid", "&shot=mid", { wait: 6500 });
  await shot("fallback-countdown", "&shot=countdown2", { wait: 6500 });
  await shot("fallback-end", "&shot=end", { wait: 6500 });
  await shot("fallback-passive", "&shot=passive-deck", { wait: 6500 });
} else if (mode === "play") {
  await send("Emulation.setDeviceMetricsOverride",
    { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  const personas = [
    { name: "active", tapEvery: 4, maxTaps: 8, steer: "golden" },
    { name: "clumsy", tapEvery: 9, maxTaps: 4, steer: "wander" },
    { name: "passive", tapEvery: 0, maxTaps: 0, steer: "none" },
  ];
  const results = [];
  for (const seed of (process.env.SEEDS ? process.env.SEEDS.split(",").map(Number) : [20261230, 42, 7, 12345, 999])) {
  for (const p of personas) {
    await send("Page.navigate", { url: BASE.replace("seed=20261230", "seed=" + seed) });
    await sleep(2400);
    const res = await evaluate(`(() => {
      const g = window.__lighter, S = g.state;
      const canvas = document.querySelector("canvas");
      const tap = (x, y) => {
        for (const type of ["pointerdown", "pointerup"])
          canvas.dispatchEvent(new PointerEvent(type,
            { pointerId: 7, clientX: x, clientY: y, bubbles: true }));
      };
      g.start();
      let t = 0, taps = 0, landed = 0, accidental = 0, lastTap = -99;
      let countdownAt = null, lastBeats = S.beats, lastBeatT = 0, longestGap = 0, maxGate = 0;
      const tapEvery = ${p.tapEvery}, maxTaps = ${p.maxTaps}, steer = "${p.steer}";
      while (S.phase !== "ended" && t < 140) {
        g.step(0.5); t += 0.5;
        if (S.beats !== lastBeats) { longestGap = Math.max(longestGap, t - lastBeatT); lastBeatT = t; lastBeats = S.beats; }
        maxGate = Math.max(maxGate, S.gateTime || 0);
        if (S.phase === "countdown" && countdownAt == null) countdownAt = t;
        if (S.phase === "playing") {
          if (steer === "golden" && S.golden.length) S.targetX = S.golden[0].x;
          if (steer === "wander") S.targetX = 195 + Math.sin(t * 0.7) * 130;
          if (tapEvery && taps < maxTaps && t - lastTap >= tapEvery && t > 2) {
            const w = S.weights.find(w => !w.gone);
            if (w) {
              const before = S.released;
              tap(w.x, w.y); taps++; lastTap = t;
              if (S.released > before) landed++; else accidental++;
            }
          }
        }
      }
      return { persona: "${p.name}", complete: +t.toFixed(1), countdownAt,
        released: S.released, still: S.weights.filter(w => !w.gone).map(w => w.label),
        kept: [...new Set(S.kept)], gateStall: +maxGate.toFixed(1),
        longestBeatGap: +longestGap.toFixed(1), taps, landed, accidental,
        phase: S.phase, line: g.personalLine(), stats: g.stats() };
    })()`);
    res.seed = seed;
    results.push(res);
    fs.writeFileSync(path.join(EVID, "play-log.json"),
      JSON.stringify({ build: "l20261231-16", console: consoleMsgs, personas: results }, null, 2));
    console.log(JSON.stringify(res));
  }
  }
  fs.writeFileSync(path.join(EVID, "play-log.json"),
    JSON.stringify({ build: "l20261231-16", console: consoleMsgs, personas: results }, null, 2));
} else if (mode === "share-real") {
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Browser.grantPermissions", { permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"], origin: "http://127.0.0.1:" + PORT }, false).catch(e => console.log("grant", e.message));
  await send("Page.navigate", { url: BASE + "&shot=end" });
  await sleep(5500);
  const click = async (sel) => {
    const r = await evaluate("(() => { const el = document.querySelector('" + sel + "'); const b = el.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, text: el.textContent.trim().slice(0, 60) }; })()");
    console.log("click", sel, JSON.stringify(r));
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x: r.x, y: r.y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: r.x, y: r.y, button: "left", clickCount: 1 });
    await sleep(900);
  };
  await click("#shareBtn");
  let r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(EVID, "share-real-fallback-390.png"), Buffer.from(r.result.data, "base64"));
  await click("#copyLinkBtn");
  const state = await evaluate("({ btn: document.getElementById('copyLinkBtn').textContent, note: document.getElementById('shareNote').textContent, link: document.getElementById('shareLink').value })");
  console.log("share-state", JSON.stringify(state));
  fs.writeFileSync(path.join(EVID, "share-real.json"), JSON.stringify(state, null, 2));
  r = await send("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(EVID, "share-real-copied-390.png"), Buffer.from(r.result.data, "base64"));
} else if (mode === "test") {
  for (const tm of ["full", "passive"]) {
    await send("Page.navigate", { url: BASE + "&test=" + tm });
    await sleep(25000);
    console.log(tm, await evaluate(
      "document.getElementById('testResult')?.textContent || 'NO RESULT'"));
  }
}
console.log("CONSOLE", JSON.stringify(consoleMsgs));
ws.close(); chrome.kill(); server.close();
process.exit(0);
