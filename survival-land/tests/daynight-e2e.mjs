#!/usr/bin/env node
// Focused day/night + Clark swim, raw CDP touch, seeded island save.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = join(root, "..", "survival-land-shots"); mkdirSync(shotsDir, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webmanifest": "application/manifest+json", ".md": "text/plain" };
const server = createServer(async (req, res) => { try {
  let path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = normalize(join(root, path)); if (!file.startsWith(root)) throw new Error("x");
  res.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" }); res.end(await readFile(file));
} catch { res.writeHead(404); res.end("nf"); } });
await new Promise((r) => server.listen(0, r));
const exe = ["/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome", "/usr/bin/chromium"].find((c) => existsSync(c));
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const context = await browser.newContext({ viewport: { width: 820, height: 600 }, hasTouch: true, isMobile: true,
  userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15" });
await context.addInitScript(() => localStorage.setItem("survival-land-v1",
  JSON.stringify({ schemaVersion: 1, step: "survive", day: 1, ateToday: true, done: false })));
const page = await context.newPage(); const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));
const failures = []; const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${d ? ` (${d})` : ""}`); if (!ok) failures.push(n); };
const cdp = await context.newCDPSession(page); let seq = 10;
const touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
async function tapXY(x, y) { const id = seq++; await touch("touchStart", [{ x, y, id }]); await page.waitForTimeout(90); await touch("touchEnd", []); }
async function tapButton(label) { const b = await page.evaluate((t) => { const el = [...document.querySelectorAll("button")].find((e) => e.textContent.trim() === t);
  const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, label); await tapXY(b.x, b.y); }
const state = () => page.evaluate(() => window.__SL.getState());
async function driveTo(tx, tz, radius = 1.6, ms = 90000) {
  const c = await page.evaluate(() => { const r = document.querySelector('[data-testid="joystick"]').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  const id = seq++; await touch("touchStart", [{ x: c.x, y: c.y - 40, id }]); const t0 = Date.now();
  try { while (Date.now() - t0 < ms) { const s = await state();
    const dx = tx - s.player.x, dz = tz - s.player.z, d = Math.hypot(dx, dz);
    if (d < radius) return s;
    await touch("touchMove", [{ x: c.x + (dx / d) * 46, y: c.y + (dz / d) * 46, id }]); await page.waitForTimeout(220);
  } throw new Error(`driveTo ${tx},${tz} at ${JSON.stringify((await state()).player)}`);
  } finally { await touch("touchEnd", []); await page.waitForTimeout(150); }
}
await page.goto(`http://127.0.0.1:${server.address().port}/?v=4`, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__SL, null, { timeout: 30000 });
await tapButton("Keep playing"); await page.waitForTimeout(800);
let s = await state();
const hud0 = await page.textContent("body");
check("quick day hud 0:15/0:25", s.step === "survive" && s.secondsLeft <= 15 && hud0.includes("Night lasts 0:25 - monsters come"), `${s.objective} ${s.secondsLeft}`);
await tapButton("USE"); await page.waitForTimeout(400); s = await state();
check("eat loose coconut quick day", s.objective.includes("Explore before night") || s.phase === "night", s.objective);
await page.screenshot({ path: join(shotsDir, "07-island-day-hud.png") });
await driveTo(5, 6, 1.8); // wait at sleep mat, south safe zone
const tDay = Date.now();
for (let i = 0; i < 60 && (await state()).phase !== "night"; i++) await page.waitForTimeout(500);
check("daytime ends quick", Date.now() - tDay < 22000, `${Date.now() - tDay}ms`);
await page.waitForTimeout(2500); s = await state();
const minDist = Math.min(...s.monsters.map((m) => Math.hypot(m.x - s.player.x, m.z - s.player.z)));
const safeDist = Math.min(...s.monsters.flatMap((m) => [Math.hypot(m.x + 5, m.z - 7), Math.hypot(m.x - 5, m.z - 6)]));
check("night monsters capped 3 not surrounding safe zone", s.monsters.length === 3 && s.objective.includes("Night 1 of 5") && minDist > 4 && safeDist >= 5.1 && s.monsters.every((m) => m.z < s.player.z - 2), JSON.stringify({ monsters: s.monsters, player: s.player, minDist, safeDist }));
await page.screenshot({ path: join(shotsDir, "08-island-night-monsters.png") });
await tapButton("USE"); // sleep at mat, escape night
for (let i = 0; i < 60 && !((await state()).day === 2 && (await state()).phase === "day"); i++) await page.waitForTimeout(500);
await page.waitForTimeout(600); s = await state();
check("sleep one night only day2 quick clock monsters despawn", s.day === 2 && s.phase === "day" && s.secondsLeft <= 15 && s.monsters.length === 0, `${s.day} ${s.phase} ${s.secondsLeft} monsters=${s.monsters.length}`);
await page.screenshot({ path: join(shotsDir, "09-day2-dawn.png") });
// Natural full quick cycle day2 -> night2 (cap again) -> day3, no debug clock.
for (let i = 0; i < 60 && (await state()).phase !== "night"; i++) await page.waitForTimeout(500);
await page.waitForTimeout(1200); s = await state();
check("natural night2 cap 3", s.day === 2 && s.phase === "night" && s.monsters.length === 3, `${s.day} ${s.phase} ${s.monsters.length}`);
// Unsafe north: monsters approach slow from north only, south gap open to escape.
await driveTo(0, -2, 1.8); await page.waitForTimeout(3000); s = await state();
const minDist2 = Math.min(...s.monsters.map((m) => Math.hypot(m.x - s.player.x, m.z - s.player.z)));
check("unsafe monsters north only not surrounding", s.monsters.length === 3 && minDist2 > 3 && s.monsters.every((m) => m.z < s.player.z - 1.5), JSON.stringify({ monsters: s.monsters, player: s.player, minDist2 }));
await driveTo(5, 6, 1.8); s = await state();
check("escape south to mat safe", Math.hypot(s.player.x - 5, s.player.z - 6) < 2.2, JSON.stringify(s.player));
for (let i = 0; i < 60 && !((await state()).day === 3 && (await state()).phase === "day"); i++) await page.waitForTimeout(500);
s = await state();
check("natural dawn day3 despawn", s.day === 3 && s.phase === "day" && s.monsters.length === 0, `${s.day} ${s.phase} ${s.monsters.length}`);
for (const day of [3, 4, 5]) {
  await page.evaluate((d) => { window.__SL.setDay(d); window.__SL.setClock("night", 8); }, day);
  await page.waitForTimeout(1600); // sleep guard window
  await driveTo(5, 6, 1.8); await tapButton("USE"); await page.waitForTimeout(900);
}
s = await state();
check("after night5 swim clark", s.step === "clarkWalk" && s.objective.includes("Swim to Clark"), `${s.step} ${s.objective}`);
await page.screenshot({ path: join(shotsDir, "10-swim-to-clark.png") });
await driveTo(0, -21, 1.6, 120000); await page.waitForTimeout(800); s = await state();
check("clark arrival swim", s.clarkArrived === true && s.objective.includes("You made it"), s.objective);
await page.screenshot({ path: join(shotsDir, "11-clark-arrival.png") });
check("zero console errors", errors.length === 0, errors.join(" | ").slice(0, 300));
await browser.close(); server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
