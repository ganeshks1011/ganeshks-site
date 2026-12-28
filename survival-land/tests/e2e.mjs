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
const base = `http://127.0.0.1:${server.address().port}/?v=1`;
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
async function driveTo(tx, tz, { radius = 1.6, ms = 40000, untilStep = null } = {}) {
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
await driveTo(0, -13, { untilStep: "plane" });
s = await state();
check("plane pilot", s.step === "plane" && s.objective.includes("pilot"), s.objective);
await shot("03-plane.png");
await holdButton("HOLD GAS", "swim", 90000);
s = await state();
check("splash swim", s.step === "swim", s.objective);
await shot("04-swim.png");
await driveTo(0, -10, { untilStep: "survive" });
s = await state();
check("cider island day 1", s.step === "survive" && s.objective.includes("Day 1 of 5"), s.objective);
await shot("05-island.png");
check("part 1 done card", (await page.textContent("body")).includes("Part 1 done"));
await shot("06-part1-done.png");
await tapButton("Keep exploring");
await driveTo(-3, 5, { radius: 2.2 });
await tapButton("EAT");
await page.waitForTimeout(400);
s = await state();
check("eat coconut day 1", s.objective.includes("Explore the island"), s.objective);
await shot("07-island-explore.png");
check("save persisted", await page.evaluate(() =>
  JSON.parse(localStorage.getItem("survival-land-v1")).step === "survive"));
check("zero console errors", errors.length === 0, errors.join(" | ").slice(0, 400));

await browser.close();
server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
