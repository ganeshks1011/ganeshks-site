#!/usr/bin/env node
// Bujji Dec 29: "Why is the penguin not showing me the tour? And I
// don't see the clown. Nor the park." Entry must be unmissable from
// fresh AND mid-chapter old saves: title buttons name Gummy/Park,
// starting resets the chapter step, spawn faces the first target.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = join(root, "..", "..", "friends-vs-monsters-shots");
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".glb": "model/gltf-binary", ".hdr": "application/octet-stream",
  ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".webmanifest": "application/manifest+json" };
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
const base = `http://127.0.0.1:${server.address().port}/?v=12`;
const exe = ["/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
  "/usr/bin/chromium", "/usr/bin/google-chrome"].find((c) => existsSync(c));
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
  args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"] });
const failures = [];
const check = (n, c, d = "") => { console.log(`${c ? "PASS" : "FAIL"} ${n}${d ? ` (${d})` : ""}`); if (!c) failures.push(n); };

async function runCase(name, seedSave) {
  const context = await browser.newContext({ viewport: { width: 1180, height: 820 },
    hasTouch: true, isMobile: true,
    userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15" });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  if (seedSave) await page.addInitScript((save) => {
    localStorage.setItem("friends-vs-monsters-v1", JSON.stringify(save));
  }, seedSave);
  await page.goto(base, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector("text=Gummy Penguin Tour", { timeout: 60000 });
  await page.waitForTimeout(2000);
  const cdp = await context.newCDPSession(page);
  const tap = async (label) => {
    const box = await page.locator(`button:has-text("${label}")`).first().boundingBox({ timeout: 90000 });
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 7 }] });
    await page.waitForTimeout(180);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(5000);
  };
  const state = () => page.evaluate(() => {
    const s = window.__FVM_NEXT.store.getState();
    return { stage: s.stage, objective: s.objective, ch3: s.save.ch3Step, ch4: s.save.ch4Step,
      buttons: [...document.querySelectorAll("button")].map((b) => b.textContent.trim()) };
  });
  await page.screenshot({ path: join(shotsDir, `entry12-${name}-title.png`), timeout: 90000 });
  let st = await state();
  check(`${name} title names Gummy + Park`, st.buttons.includes("Gummy Penguin Tour") && st.buttons.includes("Park Clown"), st.buttons.join("|"));

  await tap("Gummy Penguin Tour");
  st = await state();
  check(`${name} Gummy entry snow step0`, st.stage === "snow" && st.ch3 === 0, JSON.stringify(st));
  check(`${name} objective tap RIDE`, st.objective.includes("RIDE") && st.objective.includes("Gummy"), st.objective);
  check(`${name} RIDE button at spawn`, st.buttons.includes("RIDE"), st.buttons.join("|"));
  await page.screenshot({ path: join(shotsDir, `entry12-${name}-gummy-start.png`), timeout: 90000 });
  await tap("RIDE");
  st = await state();
  check(`${name} tour starts step1`, st.ch3 === 1 && st.objective.includes("tour"), JSON.stringify(st));
  await page.screenshot({ path: join(shotsDir, `entry12-${name}-gummy-tour.png`), timeout: 90000 });

  await page.evaluate(() => window.__FVM_NEXT.store.getState().setShowChapters(true));
  await page.waitForTimeout(1200);
  const cardText = await page.evaluate(() => document.body.innerText);
  check(`${name} cards name tour + park clown`,
    cardText.includes("Chapter 3: Gummy Penguin Tour") && cardText.includes("Chapter 4: Park Clown")
    && cardText.includes("Play Gummy Tour") && cardText.includes("Play Park Clown"));
  await page.screenshot({ path: join(shotsDir, `entry12-${name}-chapters.png`), timeout: 90000 });
  await tap("Play Park Clown");
  st = await state();
  check(`${name} park entry step0`, st.stage === "park" && st.ch4 === 0, JSON.stringify(st));
  check(`${name} objective talk Mom park`, st.objective.includes("Mom") && st.objective.includes("park"), st.objective);
  check(`${name} TALK button at spawn`, st.buttons.includes("TALK"), st.buttons.join("|"));
  await page.screenshot({ path: join(shotsDir, `entry12-${name}-park.png`), timeout: 90000 });
  await tap("TALK");
  st = await state();
  check(`${name} park play step1`, st.ch4 === 1, JSON.stringify(st));
  check(`${name} zero console errors`, errors.length === 0, errors.join(" | ").slice(0, 300));
  await context.close();
}

await runCase("fresh", null);
// Mid-chapter old save: the exact trap (later steps, other stages).
await runCase("oldsave", { name: "Bujji", stage: "spaceship", started: true, owned: true,
  ch3Step: 6, ch3Done: false, ch4Step: 7, ch4Done: false, money: 40, land: 3, pets: [] });
await browser.close(); server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
