#!/usr/bin/env node
// Realistic Gummy house + first-person Chapter 3 (Bujji Dec 27:
// "Just make the house realistic" / "Then make me in first person
// again"). Raw CDP touch like a real iPad: sled arrival, drag look,
// joystick movement, stairs, room search, window escape, and
// first-person movement in truck/police/building.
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

await page.addInitScript(() => {
  localStorage.setItem("friends-vs-monsters-v1", JSON.stringify({
    name: "Tester", stage: "snow", money: 1000, owned: true,
    pets: [], land: 6, round: 2, monster: 0, wonOnce: true,
    bankKey: true, bankBox: true, bankTools: true, bankLooted: true,
    started: true, ch2Unlocked: true, ch2Done: true, ch2Puzzle: 3,
    ch2Lagoon: true, ch2Pearls: [0, 1, 2, 3, 4], ch2Challenges: 3,
    ch2Gold: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ch2MuseumDone: true,
    ch2IntroSeen: true, ch3Step: 0, ch3Done: false,
  }));
});
await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
await page.tap("button:has-text('Continue')", { timeout: 15000 }).catch(async () => {
  await page.evaluate(() => [...document.querySelectorAll("button")]
    .find((b) => b.textContent.includes("Continue"))?.click());
});
await page.waitForTimeout(4000);

const state = () => page.evaluate(() => {
  const d = window.__FVM_NEXT;
  const s = d.store.getState();
  return {
    ...d.playerPosition, stage: s.stage, step: s.save.ch3Step,
    objective: s.objective, nearest: s.nearestInteractable?.label ?? "",
    yaw: d.input.cameraYaw, pitch: d.input.cameraPitch,
  };
});
const goStage = async (stage, spawn, yaw = 0) => {
  await page.evaluate(([name, at, facing]) => {
    window.__FVM_NEXT.store.getState().goToStage(name, at, facing); window.__FVM_NEXT.input.cameraYaw = facing; window.__FVM_NEXT.input.cameraPitch = 0;
  }, [stage, spawn, yaw]);
  await page.waitForTimeout(3000);
};
const patchStep = async (step) => {
  await page.evaluate((value) => {
    window.__FVM_NEXT.store.getState().patchSave({ ch3Step: value });
  }, step);
  await page.waitForTimeout(600);
};
const cdp = await context.newCDPSession(page);
const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });

const joystickForward = async (holdMs) => {
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox({ timeout: 90000 });
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(holdMs);
  await touch("touchEnd", []);
  await page.waitForTimeout(400);
};
const tapUse = async () => {
  const box = await page.locator("button:has-text('USE')").boundingBox({ timeout: 90000 });
  await touch("touchStart", [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 2 }]);
  await page.waitForTimeout(250);
  await touch("touchEnd", []);
  await page.waitForTimeout(3000);
};

// Exterior, first person: realistic house ahead, drag look turns.
await goStage("snow", [0, 1.2, 5], 0);
await page.screenshot({ timeout: 90000, path: join(shotsDir, "house-exterior-fp.png") });
let s = await state();
check("snow objective is sled boat", s.objective.includes("sled boat"), s.objective);
const yawBefore = s.yaw;
await touch("touchStart", [{ x: 650, y: 300, id: 3 }]);
for (let i = 1; i <= 6; i += 1) {
  await touch("touchMove", [{ x: 650 - i * 28, y: 300 - i * 12, id: 3 }]);
  await page.waitForTimeout(80);
}
await touch("touchEnd", []);
await page.waitForTimeout(500);
s = await state();
check("raw-touch drag look turns first-person camera",
  Math.abs(s.yaw - yawBefore) > 0.3 && s.pitch > 0.1,
  `yaw ${yawBefore.toFixed(2)}->${s.yaw.toFixed(2)} pitch ${s.pitch.toFixed(2)}`);

// Sled boat arrival -> tour step, spawn at the house door.
await goStage("snow", [0, 1.2, 11.5], 0);
await page.waitForFunction(
  () => window.__FVM_NEXT.store.getState().nearestInteractable?.label.includes("sled"),
  null, { timeout: 30000 },
).catch(() => {});
s = await state();
check("sled USE prompt", s.nearest.includes("sled"), s.nearest);
await tapUse();
s = await state();
check("sled ride arrives at house, tour objective",
  s.stage === "snow" && s.step === 1 && s.objective.includes("tour"),
  `${s.stage} step ${s.step} z ${s.z.toFixed(1)} "${s.objective}"`);
await page.screenshot({ timeout: 90000, path: join(shotsDir, "house-interior-fp.png") });

// Walk in through the door and across the ground floor.
await goStage("snow", [0, 1.2, -8.5], 0);
const zBeforeWalk = (await state()).z;
{
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox({ timeout: 90000 });
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  for (let tick = 0; tick < 90; tick += 1) {
    await page.waitForTimeout(500);
    s = await state();
    if (s.z < -14) break;
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(400);
  s = await state();
}
check("first-person walk through door into house",
  s.z < zBeforeWalk - 3 && s.z < -12 && s.z > -24.2, `z ${zBeforeWalk.toFixed(1)}->${s.z.toFixed(1)}`);

// Stairs up the left wall to the upper floor.
await patchStep(2);
await goStage("snow", [-6.2, 1.2, -12.6], 0);
// Headless SwiftShader physics runs in slow motion indoors: hold
// the joystick until upstairs instead of a fixed time.
{
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox({ timeout: 90000 });
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  for (let tick = 0; tick < 90; tick += 1) {
    await page.waitForTimeout(500);
    s = await state();
    if (tick % 10 === 0) console.log("stairs tick", tick, JSON.stringify(s));
    if (s.y > 2.4) break;
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(400);
  s = await state();
}
check("stairs reach upper floor", s.y > 2.4, `y ${s.y.toFixed(2)} z ${s.z.toFixed(1)}`);
await goStage("snow", [0, 4.6, -14.5], 0);
await page.screenshot({ timeout: 90000, path: join(shotsDir, "house-upstairs-fp.png") });

// Room search markers in order -> window objective.
for (const spot of [[-5, 4.6, -20], [0, 4.6, -22], [5, 4.6, -20]]) {
  await goStage("snow", spot, 0);
}
s = await state();
check("room search advances to window escape",
  s.step === 3 && s.objective.includes("window"), `step ${s.step} "${s.objective}"`);

// Window escape -> truck parkour, first person.
await goStage("snow", [5.4, 4.6, -22], 0);
await page.waitForFunction(
  () => window.__FVM_NEXT.store.getState().nearestInteractable?.label.includes("window"),
  null, { timeout: 30000 },
).catch(() => {});
await tapUse();
s = await state();
check("window escape reaches truck stage", s.stage === "truck" && s.step === 4,
  `${s.stage} step ${s.step}`);
await page.screenshot({ timeout: 90000, path: join(shotsDir, "truck-fp.png") });
const truckZ = s.z;
{
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox({ timeout: 90000 });
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  for (let tick = 0; tick < 90; tick += 1) {
    await page.waitForTimeout(500);
    s = await state();
    if (s.z < -14) break;
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(400);
  s = await state();
}
check("truck parkour first-person movement", s.z < truckZ - 1.5,
  `z ${truckZ.toFixed(1)}->${s.z.toFixed(1)} y ${s.y.toFixed(2)}`);

// Police + building interiors, first person movement.
await patchStep(5);
await goStage("police", [0, 1.2, 8], 0);
const policeZ = (await state()).z;
{
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox({ timeout: 90000 });
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  for (let tick = 0; tick < 90; tick += 1) {
    await page.waitForTimeout(500);
    s = await state();
    if (s.z < -14) break;
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(400);
  s = await state();
}
check("police station first-person movement", s.z < policeZ - 1.5,
  `z ${policeZ.toFixed(1)}->${s.z.toFixed(1)}`);
await patchStep(10);
await goStage("building", [0, 1.2, 10], 0);
const buildingZ = (await state()).z;
{
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox({ timeout: 90000 });
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  for (let tick = 0; tick < 90; tick += 1) {
    await page.waitForTimeout(500);
    s = await state();
    if (s.z < -14) break;
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(400);
  s = await state();
}
check("abandoned building first-person movement", s.z < buildingZ - 1.5,
  `z ${buildingZ.toFixed(1)}->${s.z.toFixed(1)}`);

check("zero console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
