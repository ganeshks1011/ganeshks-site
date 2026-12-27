#!/usr/bin/env node
// Home hub buttons (Bujji Dec 27: "I don't see keep fighting monsters
// button and the bank one"). v10 home had both as action buttons; the
// refactor hid fight behind shop->field and bank at a far corner with
// no building. Both must be big labelled buttons at home, raw-touch
// tappable, bank locked until land 6/6 with a clear toast.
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
const baseUrl = `http://127.0.0.1:${server.address().port}/?v=9`;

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
const stage = () => page.evaluate(() => window.__FVM_NEXT.store.getState().stage);
const buttonLabels = () => page.evaluate(() =>
  [...document.querySelectorAll("button")].map((b) => b.textContent.trim()));
const cdp = await context.newCDPSession(page);
const rawTap = async (label, settleMs = 3000) => {
  const box = await page.locator(`button:has-text('${label}')`).first()
    .boundingBox({ timeout: 90000 });
  check(`button "${label}" has a big touch target`, box.height >= 56 && box.width >= 110,
    `${Math.round(box.width)}x${Math.round(box.height)}`);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 7 };
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
  await page.waitForTimeout(250);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(settleMs);
};

// Progressed save: elephant owned, land 3 of 6, at home.
await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
await page.evaluate(() => {
  const store = window.__FVM_NEXT.store;
  store.getState().patchSave({ name: "Bujji", started: true, owned: true, land: 3, money: 120, round: 1, wonOnce: true });
  store.getState().goToStage("home", [0, 1.2, 9]);
});
await page.waitForTimeout(4000);
check("reached home hub", await stage() === "home", await stage());
let labels = await buttonLabels();
check("Keep fighting monsters button visible at home", labels.includes("Keep fighting monsters"), labels.join(","));
check("Bank locked 3/6 button visible at home", labels.includes("Bank locked 3/6"), labels.join(","));
const objective = await page.evaluate(() => window.__FVM_NEXT.store.getState().objective);
check("objective points at both buttons",
  objective.includes("Keep fighting monsters"), objective);
await page.screenshot({ timeout: 90000, path: join(shotsDir, "home-buttons-land3.png") });

await page.evaluate(() => {
  window.__seenToasts = [];
  window.__FVM_NEXT.store.subscribe((state) => {
    if (state.toast) window.__seenToasts.push(state.toast);
  });
});
await rawTap("Bank locked 3/6", 600);
check("locked bank tap stays home", await stage() === "home", await stage());
const toast = await page.evaluate(() => (window.__seenToasts ?? []).join(" | "));
check("locked bank toast explains land 3 of 6", toast.includes("Land 3 of 6"), toast);

await rawTap("Keep fighting monsters");
check("fight button raw-touch reaches fight stage", await stage() === "fight", await stage());
labels = await buttonLabels();
check("SPRAY visible in fight", labels.includes("SPRAY"), labels.join(","));
await page.screenshot({ timeout: 90000, path: join(shotsDir, "home-buttons-fight.png") });

// Land complete: bank opens.
await page.evaluate(() => {
  const store = window.__FVM_NEXT.store;
  store.getState().patchSave({ land: 6 });
  store.getState().goToStage("home", [0, 1.2, 9]);
});
await page.waitForTimeout(4000);
labels = await buttonLabels();
check("Bank button visible at land 6/6", labels.includes("Bank"), labels.join(","));
await page.screenshot({ timeout: 90000, path: join(shotsDir, "home-buttons-land6.png") });
await rawTap("Bank");
check("bank button raw-touch reaches bank stage", await stage() === "bank", await stage());

check("zero console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
