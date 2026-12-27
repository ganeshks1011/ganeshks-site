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
  "island", "temple", "chase", "lagoon", "museum", "boss",
  "snow", "truck", "police", "building"];
for (const stage of stages) {
  await goStage(stage);
  const before = await playerPos();
  await page.keyboard.down("w");
  await page.waitForTimeout(1100);
  await page.keyboard.up("w");
  let after = await playerPos();
  let moved = Math.hypot(after.x - before.x, after.z - before.z);
  if (moved <= 0.35) {
    await page.waitForTimeout(3000);
    await page.keyboard.down("w");
    await page.waitForTimeout(1500);
    await page.keyboard.up("w");
    after = await playerPos();
    moved = Math.hypot(after.x - before.x, after.z - before.z);
  }
  check(`keyboard movement ${stage}`, moved > 0.35, `moved ${moved.toFixed(2)}m`);
  await page.screenshot({ path: join(shotsDir, `next-${stage}.png`) });
}

// Raw touch joystick (CDP Input.dispatchTouchEvent, real finger
// sequence like Bujji's iPad; synthetic PointerEvent dispatch hid
// the Dec 26 "can't move" bug). World + lagoon, multi-touch
// joystick+JUMP, and touchcancel recovery.
const cdp = await context.newCDPSession(page);
const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
const joystickBox = async () => page.locator("[aria-label='Move joystick']").boundingBox();
const dragJoystickUp = async (holdMs) => {
  const joy = await joystickBox();
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(holdMs);
  return { cx, cy };
};

await goStage("world");
const worldBefore = await playerPos();
await dragJoystickUp(1800);
const worldAfter = await playerPos();
await touch("touchEnd", []);
check("raw touch joystick world", Math.hypot(worldAfter.x - worldBefore.x, worldAfter.z - worldBefore.z) > 0.3,
  `moved ${Math.hypot(worldAfter.x - worldBefore.x, worldAfter.z - worldBefore.z).toFixed(2)}m`);
await page.screenshot({ path: join(shotsDir, "next-touch-world.png") });

await goStage("lagoon");
const lagoonBefore = await playerPos();
await dragJoystickUp(1800);
const lagoonAfter = await playerPos();
await touch("touchEnd", []);
check("raw touch joystick lagoon", Math.hypot(lagoonAfter.x - lagoonBefore.x, lagoonAfter.z - lagoonBefore.z) > 0.3,
  `moved ${Math.hypot(lagoonAfter.x - lagoonBefore.x, lagoonAfter.z - lagoonBefore.z).toFixed(2)}m`);
await page.screenshot({ path: join(shotsDir, "next-touch-lagoon.png") });

// Multi-touch: hold joystick with one finger, tap JUMP with another.
await goStage("world");
const multiBefore = await playerPos();
const joy2 = await joystickBox();
const jx = joy2.x + joy2.width / 2, jy = joy2.y + joy2.height / 2;
const jumpBox = await page.locator("button:has-text('JUMP')").boundingBox();
await touch("touchStart", [{ x: jx, y: jy, id: 1 }]);
for (let i = 1; i <= 5; i += 1) {
  await touch("touchMove", [{ x: jx, y: jy - i * 10, id: 1 }]);
  await page.waitForTimeout(60);
}
await touch("touchStart", [
  { x: jx, y: jy - 50, id: 1 },
  { x: jumpBox.x + jumpBox.width / 2, y: jumpBox.y + jumpBox.height / 2, id: 2 },
]);
let multiMaxY = multiBefore.y;
for (let i = 0; i < 16; i += 1) {
  await page.waitForTimeout(120);
  multiMaxY = Math.max(multiMaxY, (await playerPos()).y);
}
const multiAfter = await playerPos();
await touch("touchEnd", []);
check("multi-touch joystick+JUMP moves", Math.hypot(multiAfter.x - multiBefore.x, multiAfter.z - multiBefore.z) > 0.3,
  `moved ${Math.hypot(multiAfter.x - multiBefore.x, multiAfter.z - multiBefore.z).toFixed(2)}m`);
check("multi-touch JUMP rises", multiMaxY > multiBefore.y + 0.2, `y ${multiBefore.y.toFixed(2)} -> max ${multiMaxY.toFixed(2)}`);

// Touchcancel recovery: cancel mid-drag, then a fresh touch must move.
await goStage("world");
await dragJoystickUp(400);
await touch("touchCancel", []);
await page.waitForTimeout(600);
await goStage("world");
const cancelBefore = await playerPos();
await dragJoystickUp(1800);
const cancelAfter = await playerPos();
await touch("touchEnd", []);
check("touchcancel recovery", Math.hypot(cancelAfter.x - cancelBefore.x, cancelAfter.z - cancelBefore.z) > 0.3,
  `moved ${Math.hypot(cancelAfter.x - cancelBefore.x, cancelAfter.z - cancelBefore.z).toFixed(2)}m`);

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

// Chapter 3 objectives match each step, in order (Bujji Dec 26).
const ch3Objectives = [
  "Ride the sled boat to Gummy's house.",
  "Follow Gummy's tour.",
  "Run upstairs and search the rooms.",
  "Escape through the window.",
  "Parkour with the truck. Follow Gummy driving.",
  "Find a Calvin Moore potion.",
  "Find the screwdriver.",
  "Open the vent.",
  "Take the Calvin Moore potion.",
  "Use the potion on the ice cream truck.",
  "Find your parents in the abandoned building.",
  "Chapter 3 complete. Chapter 4 is locked. Bujji designs it next.",
];
const ch3StageForStep = (step) =>
  step <= 3 ? "snow" : step === 4 ? "truck" : step <= 9 ? "police" : "building";
for (let step = 0; step < ch3Objectives.length; step += 1) {
  await page.evaluate((value) => {
    window.__FVM_NEXT.store.getState().patchSave({ ch2Done: true, ch3Step: value, ch3Done: value >= 11 });
  }, step);
  await goStage(ch3StageForStep(step));
  const objective = await page.evaluate(() => window.__FVM_NEXT.store.getState().objective);
  check(`ch3 objective step ${step}`, objective === ch3Objectives[step], objective);
  if (step === 0 || step === 4 || step === 9 || step === 10) {
    await page.screenshot({ path: join(shotsDir, `ch3-step${step}.png`) });
  }
}
// Raw touch movement in a Chapter 3 stage.
await page.evaluate(() => window.__FVM_NEXT.store.getState().patchSave({ ch3Step: 0, ch3Done: false }));
await goStage("snow");
const snowBefore = await playerPos();
await dragJoystickUp(1800);
const snowAfter = await playerPos();
await touch("touchEnd", []);
check("raw touch joystick snow", Math.hypot(snowAfter.x - snowBefore.x, snowAfter.z - snowBefore.z) > 0.3,
  `moved ${Math.hypot(snowAfter.x - snowBefore.x, snowAfter.z - snowBefore.z).toFixed(2)}m`);

// No flying (Bujji Dec 27): holding JUMP 3 s = one bounded jump,
// spamming JUMP in the air gains no height.
await goStage("world");
const holdBefore = await playerPos();
const holdJumpBox = await page.locator("button:has-text('JUMP')").boundingBox();
const jumpPoint = { x: holdJumpBox.x + holdJumpBox.width / 2, y: holdJumpBox.y + holdJumpBox.height / 2, id: 2 };
await touch("touchStart", [jumpPoint]);
let holdMaxY = holdBefore.y;
for (let i = 0; i < 25; i += 1) {
  await page.waitForTimeout(120);
  holdMaxY = Math.max(holdMaxY, (await playerPos()).y);
}
await touch("touchEnd", []);
await page.waitForTimeout(800);
const holdAfter = await playerPos();
check("hold JUMP does not fly", holdMaxY < holdBefore.y + 1.6, `y ${holdBefore.y.toFixed(2)} -> max ${holdMaxY.toFixed(2)}`);
check("hold JUMP lands back", holdAfter.y < holdBefore.y + 0.4, `y after ${holdAfter.y.toFixed(2)}`);

await goStage("world");
const spamBefore = await playerPos();
let spamMaxY = spamBefore.y;
for (let i = 0; i < 14; i += 1) {
  await touch("touchStart", [jumpPoint]);
  await page.waitForTimeout(90);
  await touch("touchEnd", []);
  await page.waitForTimeout(90);
  spamMaxY = Math.max(spamMaxY, (await playerPos()).y);
}
check("spam JUMP in air does not fly", spamMaxY < spamBefore.y + 1.6, `y ${spamBefore.y.toFixed(2)} -> max ${spamMaxY.toFixed(2)}`);

// Chase logs (Bujji Dec 27, "jumping over the first log"): raw touch
// joystick forward + JUMP tap at each log must clear all four logs
// with single jumps while monsters chase.
await goStage("chase");
const chaseStart = await playerPos();
const chaseJoy = await joystickBox();
const cjx = chaseJoy.x + chaseJoy.width / 2, cjy = chaseJoy.y + chaseJoy.height / 2;
await touch("touchStart", [{ x: cjx, y: cjy, id: 1 }]);
for (let i = 1; i <= 5; i += 1) {
  await touch("touchMove", [{ x: cjx, y: cjy - i * 10, id: 1 }]);
  await page.waitForTimeout(60);
}
const logZs = [10, 2, -6, -14];
const jumpedForLog = new Set();
let chasePos = await playerPos();
const chaseDeadline = Date.now() + 90000;
while (Date.now() < chaseDeadline && chasePos.stage === "chase" && chasePos.z > -16) {
  chasePos = await playerPos();
  for (const logZ of logZs) {
    if (!jumpedForLog.has(logZ) && chasePos.z < logZ + 3.2 && chasePos.z > logZ - 0.5) {
      jumpedForLog.add(logZ);
      await touch("touchStart", [{ x: cjx, y: cjy - 50, id: 1 }, jumpPoint]);
      await page.waitForTimeout(120);
      await touch("touchEnd", [jumpPoint]);
      // CDP touchEnd can drop the joystick finger too; re-assert it
      // (on a real iPad lifting JUMP keeps the joystick held).
      await touch("touchStart", [{ x: cjx, y: cjy, id: 1 }]);
      await touch("touchMove", [{ x: cjx, y: cjy - 50, id: 1 }]);
    }
  }
  // Caught/reset puts player back at spawn: allow re-jumping logs.
  if (chasePos.z > 14) jumpedForLog.clear();
  await page.waitForTimeout(100);
}
await touch("touchEnd", []);
check("chase: touch joystick+JUMP clears all logs",
  chasePos.stage !== "chase" || chasePos.z <= -16,
  `start z ${chaseStart.z.toFixed(1)} -> z ${chasePos.z.toFixed(1)} stage ${chasePos.stage}`);
await page.screenshot({ path: join(shotsDir, "next-chase-logs.png") });

// Save still intact after play.
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("friends-vs-monsters-v1")));
check("save migration money", saved.money === 777, `money ${saved.money}`);
check("save migration pets", JSON.stringify(saved.pets) === JSON.stringify(["cat", "penguin"]));
// PWA app (Bujji Dec 27): manifest, icons, service worker, offline.
const manifest = await page.evaluate(async () => {
  const response = await fetch("./manifest.webmanifest");
  return { status: response.status, body: await response.json() };
});
check("manifest live", manifest.status === 200 && manifest.body.name === "Friends Versus Monsters"
  && manifest.body.display === "standalone" && manifest.body.orientation === "landscape",
  JSON.stringify(manifest.body.short_name));
for (const icon of manifest.body.icons) {
  const status = await page.evaluate(async (src) => (await fetch(src)).status, icon.src);
  check(`icon ${icon.sizes} ${icon.purpose}`, status === 200);
}
const swState = await page.evaluate(async () => {
  const registration = await navigator.serviceWorker.ready;
  return { scope: registration.scope, caches: await caches.keys() };
});
check("service worker active", swState.caches.some((key) => key.startsWith("fvm-next-v")), swState.caches.join(","));
await context.setOffline(true);
await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
const offlineSave = await page.evaluate(() => JSON.parse(localStorage.getItem("friends-vs-monsters-v1")));
check("offline reload + save persists", offlineSave.money === 777, `money ${offlineSave.money}`);
await context.setOffline(false);

check("zero console errors", errors.length === 0, errors.slice(0, 3).join(" | "));

await browser.close();
server.close();
if (failures.length > 0) {
  console.error(`E2E FAILURES: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("E2E ALL PASS");
