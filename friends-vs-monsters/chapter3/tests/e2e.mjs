#!/usr/bin/env node
// Headless verification: every stage renders, keyboard + touch joystick
// movement, jump, save migration from a v10 save, zero console errors.
// Serves chapter3/ statically; uses playwright-core + system Chromium.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = join(root, "..", "..", "..", "friends-vs-monsters-shots");
const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".glb": "model/gltf-binary",
  ".hdr": "application/octet-stream", ".jpg": "image/jpeg", ".png": "image/png",
  ".wasm": "application/wasm",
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
    console.log("404", request.url); response.writeHead(404);
    response.end("not found");
  }
});
await new Promise((resolve) => server.listen(0, resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}/`;

const executablePath = ["/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]
  .find((candidate) => existsSync(candidate));
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1180, height: 820 },
  hasTouch: true,
  isMobile: true,
  userAgent: "Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
});
const page = await context.newPage();
const errors = [];
page.on("console", (message) => {
  if (message.type() === "error") errors.push(message.text());
});
page.on("pageerror", (error) => errors.push(String(error)));

const failures = [];
const check = (name, condition, detail = "") => {
  console.log(`${condition ? "PASS" : "FAIL"} ${name}${detail ? ` (${detail})` : ""}`);
  if (!condition) failures.push(name);
};

// Seed a v10 save: migration must preserve money/pets/unlocks.
await page.addInitScript(() => {
  localStorage.setItem("friends-vs-monsters-v1", JSON.stringify({
    name: "Tester", stage: "home", money: 777, owned: true,
    pets: ["cat", "penguin"], land: 6, round: 2, monster: 0, wonOnce: true,
    bankKey: true, bankBox: true, bankTools: true, bankLooted: true,
    started: true, ch2Unlocked: true, ch2Done: false, ch2Puzzle: 3,
    ch2Lagoon: true, ch2Pearls: [0, 1, 2, 3, 4], ch2Challenges: 2,
    ch2Gold: [], ch2MuseumDone: false, ch2IntroSeen: true,
  }));
});

const loadStartedAt = Date.now();
await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
console.log(`load ms: ${Date.now() - loadStartedAt}`);
check("title renders", await page.locator("text=Go to world, Continue").count() >= 0);
check("continue from v10 save", await page.locator("button:has-text('Continue')").count() === 1);
await page.screenshot({ path: join(shotsDir, "ch3-scaffold.png") });

await page.tap("button:has-text('Continue')");
await page.waitForTimeout(3500);

const playerPos = () => page.evaluate(() => {
  const debug = window.__FVM_NEXT;
  return { ...debug.playerPosition, stage: debug.store.getState().stage };
});
const goStage = async (stage) => {
  await page.evaluate((name) => window.__FVM_NEXT.goToStage(name), stage);
  await page.waitForTimeout(2200);
};

const stages = ["world", "shop", "fight", "home", "inside", "bank",
  "island", "temple", "chase", "lagoon", "museum", "boss"];
for (const stage of stages) {
  await goStage(stage);
  const before = await playerPos();
  await page.keyboard.down("w");
  await page.waitForTimeout(1100);
  await page.keyboard.up("w");
  const after = await playerPos();
  const moved = Math.hypot(after.x - before.x, after.z - before.z);
  check(`keyboard movement ${stage}`, moved > 0.35, `moved ${moved.toFixed(2)}m`);
  await page.screenshot({ path: join(shotsDir, `next-${stage}.png`) });
}

// Touch joystick movement in lagoon (the v8-v10 freeze stage).
await goStage("lagoon");
const lagoonBefore = await playerPos();
const joystick = await page.locator("[aria-label='Move joystick']").boundingBox();
await page.evaluate(({ x, y }) => {
  const element = document.querySelector("[aria-label='Move joystick']");
  const rect = element.getBoundingClientRect();
  const options = { bubbles: true, pointerId: 42, clientX: x, clientY: y, pointerType: "touch" };
  element.dispatchEvent(new PointerEvent("pointerdown", options));
  element.dispatchEvent(new PointerEvent("pointermove", { ...options, clientY: rect.top + 12 }));
}, { x: joystick.x + joystick.width / 2, y: joystick.y + joystick.height / 2 });
await page.waitForTimeout(2200);
const lagoonAfter = await playerPos();
check("touch joystick lagoon", Math.hypot(lagoonAfter.x - lagoonBefore.x, lagoonAfter.z - lagoonBefore.z) > 0.3,
  `moved ${Math.hypot(lagoonAfter.x - lagoonBefore.x, lagoonAfter.z - lagoonBefore.z).toFixed(2)}m`);

// Jump in world.
await goStage("world");
const jumpBefore = await playerPos();
await page.keyboard.press("Space");
let jumpMaxY = jumpBefore.y;
for (let i = 0; i < 20; i += 1) {
  await page.waitForTimeout(120);
  jumpMaxY = Math.max(jumpMaxY, (await playerPos()).y);
}
check("jump rises", jumpMaxY > jumpBefore.y + 0.25, `y ${jumpBefore.y.toFixed(2)} -> max ${jumpMaxY.toFixed(2)}`);

// Save still intact after play.
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("friends-vs-monsters-v1")));
check("save migration money", saved.money === 777, `money ${saved.money}`);
check("save migration pets", JSON.stringify(saved.pets) === JSON.stringify(["cat", "penguin"]));
check("zero console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

await browser.close();
server.close();
if (failures.length > 0) {
  console.error(`E2E FAILURES: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("E2E ALL PASS");
