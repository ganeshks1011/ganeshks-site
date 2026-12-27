#!/usr/bin/env node
// Fresh app save (Bujji Dec 27 installed the PWA, iOS gave it separate
// storage, "It shows ch 2 and 3 locked!"). Chapter select must never
// lock the designer out: Chapters 1, 2 and 3 all start from an empty
// localStorage. Story unlock flow in-game is unchanged.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = join(root, "..", "..", "friends-vs-monsters-shots");
const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".glb": "model/gltf-binary",
  ".hdr": "application/octet-stream", ".jpg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".webmanifest": "application/manifest+json",
};
const server = createServer(async (request, response) => {
  try {
    let path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (path.endsWith("/")) path += "index.html";
    const file = normalize(join(root, path));
    if (!file.startsWith(root)) throw new Error("outside root");
    const body = await readFile(file);
    response.writeHead(200, { "Content-Type": MIME[extname(file)] ?? "application/octet-stream" });
    response.end(body);
  } catch {
    response.writeHead(404); response.end("not found");
  }
});
await new Promise((resolve) => server.listen(0, resolve));
const baseUrl = `http://127.0.0.1:${server.address().port}/?v=8`;

const executablePath = ["/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
  "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]
  .find((candidate) => existsSync(candidate));
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 820, height: 600 }, hasTouch: true, isMobile: true,
  userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
});
const page = await context.newPage();
const errors = [];
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("pageerror", (e) => errors.push(String(e)));
const failures = [];
const check = (name, condition, detail = "") => {
  console.log(`${condition ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
  if (!condition) failures.push(name);
};

// Empty localStorage: exactly the fresh installed-app state.
await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
await page.waitForTimeout(2500);
check("title hint says all chapters open",
  await page.locator("text=All chapters open in Chapters").count() > 0);
await page.evaluate(() => [...document.querySelectorAll("button")]
  .find((b) => b.textContent.trim() === "Chapters")?.click());
await page.waitForTimeout(1500);
const bodyText = await page.evaluate(() => document.body.innerText);
check("chapter select says all chapters open", bodyText.includes("All chapters open"));
check("no Chapter 2 locked text", !bodyText.includes("Chapter 2 (locked)"));
check("no Chapter 3 locked text", !bodyText.includes("Chapter 3 (locked)"));
const disabled = await page.evaluate(() =>
  [...document.querySelectorAll("button")].filter((b) => b.disabled).map((b) => b.textContent.trim()));
check("no disabled chapter buttons", disabled.length === 0, disabled.join(","));
await page.screenshot({ timeout: 90000, path: join(shotsDir, "fresh-chapters-open.png") });

const stage = () => page.evaluate(() => window.__FVM_NEXT.store.getState().stage);
const tapChapterButton = async (index) => {
  // Buttons in order: Play (ch1), Start (ch2), Start (ch3), Restart, Back.
  await page.evaluate((i) => {
    const buttons = [...document.querySelectorAll("button")]
      .filter((b) => ["Play", "Start", "Replay"].includes(b.textContent.trim()));
    buttons[i]?.click();
  }, index);
  await page.waitForTimeout(3500);
};
const reopenChapters = async () => {
  await page.evaluate(() => window.__FVM_NEXT.store.getState().setShowChapters(true));
  await page.waitForTimeout(1200);
};

await tapChapterButton(1);
check("fresh save Chapter 2 starts (island)", await stage() === "island", await stage());
await reopenChapters();
await tapChapterButton(2);
check("fresh save Chapter 3 starts (snow)", await stage() === "snow", await stage());
await reopenChapters();
await tapChapterButton(0);
check("fresh save Chapter 1 starts (world)", await stage() === "world", await stage());

// Fight buttons audit (Bujji: "level 2 fight with no fight buttons"):
// fresh save, SPRAY/JUMP/joystick/crosshair visible, raw-touch hold
// SPRAY actually hits the monster, in fight and boss stages.
const cdp = await context.newCDPSession(page);
const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
for (const [stageName, spawn] of [["fight", [0, 1.2, 9]], ["boss", [0, 1.2, 11]]]) {
  await page.evaluate(([name, at]) => {
    window.__FVM_NEXT.store.getState().goToStage(name, at, 0);
  }, [stageName, spawn]);
  await page.waitForTimeout(3500);
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll("button")].map((b) => b.textContent.trim()));
  check(`${stageName} SPRAY button visible`, labels.includes("SPRAY"), labels.join(","));
  check(`${stageName} JUMP button visible`, labels.includes("JUMP"));
  check(`${stageName} joystick visible`,
    await page.locator("[aria-label='Move joystick']").count() > 0);
  const hpBefore = await page.evaluate(() => window.__FVM_NEXT.store.getState().monsterHp);
  const box = await page.locator("button:has-text('SPRAY')").boundingBox({ timeout: 90000 });
  await touch("touchStart", [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 5 }]);
  await page.waitForTimeout(3500);
  await touch("touchEnd", []);
  await page.waitForTimeout(800);
  const hpAfter = await page.evaluate(() => window.__FVM_NEXT.store.getState().monsterHp);
  check(`${stageName} raw-touch SPRAY hits monster`, hpAfter < hpBefore,
    `hp ${hpBefore}->${hpAfter}`);
  await page.screenshot({ timeout: 90000, path: join(shotsDir, `fresh-${stageName}-spray.png`) });
}

check("zero console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
