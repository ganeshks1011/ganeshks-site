#!/usr/bin/env node
// Survival Land full playthrough, raw CDP touch, iPad emulation.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = join(root, "..", "survival-land-shots");
mkdirSync(shotsDir, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".png": "image/png", ".webmanifest": "application/manifest+json", ".md": "text/plain" };
const server = createServer(async (req, res) => {
  try {
    let path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(root, path));
    if (!file.startsWith(root)) throw new Error("outside");
    res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end("nf"); }
});
await new Promise((r) => server.listen(0, r));
const base = `http://127.0.0.1:${server.address().port}/?v=4`;
const exe = ["/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
  "/usr/bin/chromium", "/usr/bin/google-chrome"].find((c) => existsSync(c));
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
  args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const context = await browser.newContext({ viewport: { width: 820, height: 600 },
  hasTouch: true, isMobile: true,
  userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15" });
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));
const failures = [];
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures.push(name);
};
const cdp = await context.newCDPSession(page);
let touchSeq = 10;
async function touch(type, points) {
  await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
}
async function tapXY(x, y) {
  const id = touchSeq++;
  await touch("touchStart", [{ x, y, id }]);
  await page.waitForTimeout(90);
  await touch("touchEnd", []);
}
async function tapButton(label) {
  const box = await page.evaluate((text) => {
    const b = [...document.querySelectorAll("button")].find((el) => el.textContent.trim() === text);
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, label);
  if (!box) throw new Error(`button not found: ${label}`);
  await tapXY(box.x, box.y);
}
const state = () => page.evaluate(() => window.__SL.getState());
async function waitStep(step, ms = 45000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    const s = await state();
    if (s.step === step) return s;
    await page.waitForTimeout(250);
  }
  const s = await state();
  throw new Error(`waitStep ${step}, at ${s.step} pos ${JSON.stringify(s.player)} obj ${s.objective}`);
}
async function joyBox() {
  return page.evaluate(() => {
    const el = document.querySelector('[data-testid="joystick"]');
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
}
// Drive joystick toward a world target (camera yaw stays 0: forward = -z).
async function driveTo(tx, tz, { radius = 1.6, ms = 90000, untilStep = null } = {}) {
  const center = await joyBox();
  const id = touchSeq++;
  await touch("touchStart", [{ x: center.x, y: center.y - 40, id }]);
  const start = Date.now();
  try {
    while (Date.now() - start < ms) {
      const s = await state();
      if (untilStep && s.step === untilStep) return s;
      const dx = tx - s.player.x; const dz = tz - s.player.z;
      const d = Math.hypot(dx, dz);
      if (d < radius && !untilStep) return s;
      const mx = d > 0.01 ? dx / d : 0;
      const mz = d > 0.01 ? -dz / d : 0;
      await touch("touchMove", [{ x: center.x + mx * 46, y: center.y - mz * 46, id }]);
      await page.waitForTimeout(220);
    }
    const s = await state();
    throw new Error(`driveTo ${tx},${tz} at ${JSON.stringify(s.player)} step ${s.step}`);
  } finally {
    await touch("touchEnd", []);
    await page.waitForTimeout(150);
  }
}
async function holdButton(label, untilStep, ms = 60000) {
  const box = await page.evaluate((text) => {
    const b = [...document.querySelectorAll("button")].find((el) => el.textContent.trim() === text);
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, label);
  const id = touchSeq++;
  await touch("touchStart", [{ x: box.x, y: box.y, id }]);
  try { return await waitStep(untilStep, ms); }
  finally { await touch("touchEnd", []); }
}
const shot = (name) => page.screenshot({ path: join(shotsDir, name) });
async function buttonBox(label) {
  return page.evaluate((text) => {
    const b = [...document.querySelectorAll("button")].find((el) => el.textContent.trim() === text);
    if (!b) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }, label);
}
// Drag on open screen (centre-bottom, where Bujji drags): pitch must move.
async function dragLook(dy) {
  const id = touchSeq++;
  const x = 410; const y = 430;
  await touch("touchStart", [{ x, y, id }]);
  for (let i = 1; i <= 6; i++) {
    await touch("touchMove", [{ x, y: y + (dy * i) / 6, id }]);
    await page.waitForTimeout(50);
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(200);
}
async function jumpPeak(label = "JUMP") {
  const before = (await state()).player.y;
  await tapButton(label);
  let peak = before;
  for (let i = 0; i < 22; i++) {
    peak = Math.max(peak, (await state()).player.y);
    await page.waitForTimeout(70);
  }
  return { before, peak };
}

await page.goto(base, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__SL, null, { timeout: 30000 });
await shot("01-title.png");
check("title Survival Land", (await page.textContent("body")).includes("SURVIVAL LAND"));
check("PWA manifest", await page.evaluate(async () => {
  const r = await fetch("./manifest.webmanifest"); const m = await r.json();
  return m.name === "Survival Land" && m.display === "standalone" && m.icons.length >= 3;
}));
await tapButton("Chapters");
const chapterText = await page.textContent("body");
check("chapter 2 locked teaser", chapterText.includes("Chapter 2: Park (locked"));
await tapButton("Back");
await tapButton("Start Chapter 1");
await page.waitForTimeout(600);
let s = await state();
check("airport objective", s.step === "airport" && s.objective === "Go to Terminal 3", s.objective);
await shot("02-airport.png");
check("airport JUMP+USE big", await (async () => {
  const j = await buttonBox("JUMP"); const u = await buttonBox("USE");
  return j && u && j.w >= 88 && u.w >= 88;
})());
await dragLook(-170);
let pitchUp = (await state()).cameraPitch;
await shot("02b-look-up.png");
await dragLook(340);
let pitchDown = (await state()).cameraPitch;
await shot("02c-look-down.png");
check("drag screen up/down pitch", pitchUp > 0.35 && pitchDown < -0.35, `${pitchUp.toFixed(2)} -> ${pitchDown.toFixed(2)}`);
await dragLook(-170);
const jump = await jumpPeak();
check("airport jump y rises", jump.peak > jump.before + 0.7, `${jump.before.toFixed(2)} -> ${jump.peak.toFixed(2)}`);
await page.waitForTimeout(700);
await tapButton("USE");
await page.waitForTimeout(300);
check("airport USE hint", (await page.textContent("body")).includes("tap USE at the door"));
await driveTo(0, -9.2, { radius: 1.2 });
await tapButton("USE");
await waitStep("plane");
s = await state();
check("plane pilot", s.step === "plane" && s.objective.includes("pilot"), s.objective);
await shot("03-plane.png");
check("plane UP/DOWN labels+buttons", await page.evaluate(() =>
  document.querySelector('[data-testid="joy-up"]')?.textContent === "UP" &&
  [...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "UP") &&
  [...document.querySelectorAll("button")].some((b) => b.textContent.trim() === "DOWN")));
{
  const gas = await buttonBox("HOLD GAS");
  const joy = await joyBox();
  const gasId = touchSeq++; const joyId = touchSeq++;
  const y0 = (await state()).player.y;
  const waitFor = async (fn, ms = 30000) => {
    const t0 = Date.now();
    while (Date.now() - t0 < ms) { const v = await fn(); if (v) return v; await page.waitForTimeout(250); }
    return null;
  };
  await touch("touchStart", [{ x: gas.x, y: gas.y, id: gasId }, { x: joy.x, y: joy.y - 48, id: joyId }]);
  await waitFor(async () => (await state()).moveZ > 0.5);
  const yUp = await waitFor(async () => { const y = (await state()).player.y; return y > y0 + 2 ? y : null; }) ?? (await state()).player.y;
  await shot("03b-flight-up.png");
  await touch("touchMove", [{ x: gas.x, y: gas.y, id: gasId }, { x: joy.x, y: joy.y + 48, id: joyId }]);
  const moveDown = await waitFor(async () => (await state()).moveZ < -0.5);
  const yDown = await waitFor(async () => { const y = (await state()).player.y; return y < yUp - 2 ? y : null; }) ?? (await state()).player.y;
  check("plane joystick down registers", !!moveDown, `moveZ ${(await state()).moveZ.toFixed(2)}`);
  await shot("03c-flight-down.png");
  await touch("touchEnd", []);
  check("plane joystick up climbs, down dives", yUp > y0 + 2 && yDown < yUp - 2,
    `${y0.toFixed(1)} -> ${yUp.toFixed(1)} -> ${yDown.toFixed(1)}`);
}
await dragLook(-170);
check("plane drag pitch up", (await state()).cameraPitch > 0.35, (await state()).cameraPitch.toFixed(2));
await holdButton("HOLD GAS", "swim", 90000);
s = await state();
check("splash swim", s.step === "swim", s.objective);
await shot("04-swim.png");
check("swim JUMP+USE visible", !!(await buttonBox("JUMP")) && !!(await buttonBox("USE")));
await dragLook(300);
check("swim drag pitch down", (await state()).cameraPitch < -0.3, (await state()).cameraPitch.toFixed(2));
await dragLook(-150);
const swimJump = await jumpPeak();
check("swim splash jump y rises", swimJump.peak > swimJump.before + 0.45,
  `${swimJump.before.toFixed(2)} -> ${swimJump.peak.toFixed(2)}`);
await driveTo(0, -10, { untilStep: "survive" });
s = await state();
check("cider island day 1", s.step === "survive" && s.objective.includes("Day 1 of 5"), s.objective);
await shot("05-island.png");
check("part 1 done card", (await page.textContent("body")).includes("Part 1 done"));
await shot("06-part1-done.png");
await tapButton("Keep exploring");
await tapButton("USE"); await page.waitForTimeout(400);
const islandJump = await jumpPeak();
check("island jump y rises", islandJump.peak > islandJump.before + 0.7,
  `${islandJump.before.toFixed(2)} -> ${islandJump.peak.toFixed(2)}`);
await page.waitForTimeout(700);
await tapButton("USE");
await page.waitForTimeout(400);
s = await state();
check("eat coconut day 1", s.objective.includes("Explore before night") || s.phase === "night", s.objective);
await shot("07-island-day-hud.png");
{
  const hud = await page.textContent("body");
  check("day hud minutes", hud.includes("Day 1 of 5 / Night 1 of 5") && hud.includes("Daytime") && hud.includes("Night lasts 0:25 - monsters come"), hud.slice(0, 300));
  const t0 = (await state()).secondsLeft;
  await page.waitForTimeout(2300);
  const t1 = (await state()).secondsLeft;
  check("daytime timer counts", t1 < t0, `${t0} -> ${t1}`);
  // Jump clock near nightfall (debug), real tick crosses into night.
  await page.evaluate(() => window.__SL.setClock("day", 2));
  await page.waitForFunction(() => window.__SL.getState().phase === "night", null, { timeout: 15000 });
  await page.waitForTimeout(900);
  s = await state();
  const nightHud = await page.textContent("body");
  check("night monsters capped 3 not surrounding", s.monsters.length === 3 && s.objective.includes("Night 1 of 5") && nightHud.includes("monsters out") && s.monsters.every((m) => Math.hypot(m.x - s.player.x, m.z - s.player.z) > 4), JSON.stringify(s.monsters));
  await shot("08-island-night-monsters.png");
  const m0 = s.monsters.map((m) => ({ ...m }));
  await page.waitForTimeout(1600);
  const m1 = (await state()).monsters;
  check("monsters chase", m1.some((m, i) => Math.hypot(m.x - m0[i].x, m.z - m0[i].z) > 0.4));
  // Sleep on mat at night -> Day 2 dawn.
  await driveTo(5, 6, { radius: 1.8 });
  await tapButton("USE");
  await page.waitForFunction(() => window.__SL.getState().day === 2 && window.__SL.getState().phase === "day", null, { timeout: 15000 });
  s = await state();
  check("sleep advances day 2", s.day === 2 && s.phase === "day" && s.secondsLeft <= 15, `${s.day} ${s.phase} ${s.secondsLeft}`);
  await shot("09-day2-dawn.png");
  // Fast-forward nights 2-5 via debug clock + real sleep taps.
  for (const day of [2, 3, 4, 5]) {
    await page.evaluate((d) => { window.__SL.setDay(d); window.__SL.setClock("night", 8); }, day);
    await page.waitForTimeout(700);
    await driveTo(5, 6, { radius: 1.8 });
    await tapButton("USE");
    await page.waitForTimeout(900);
  }
  s = await state();
  check("after night 5 swim to Clark", s.step === "clarkWalk" && s.objective.includes("Swim to Clark"), `${s.step} ${s.objective}`);
  await shot("10-swim-to-clark.png");
  await driveTo(0, -21, { radius: 1.6, ms: 120000 });
  await page.waitForTimeout(800);
  s = await state();
  check("clark house arrival by swimming", s.clarkArrived === true && s.objective.includes("You made it"), s.objective);
  await shot("11-clark-arrival.png");
}
check("save persisted", await page.evaluate(() =>
  JSON.parse(localStorage.getItem("survival-land-v1")).step === "clarkWalk"));
check("zero console errors", errors.length === 0, errors.join(" | ").slice(0, 400));

await browser.close();
server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
