#!/usr/bin/env node
// Museum movement regression (Bujji Dec 27: "I can't move inside the
// friends trio museum"). Root cause was a square BoundaryWalls
// halfExtent=10: entry spawn z=11 sat behind the invisible z=10 wall.
// Raw CDP touch like a real iPad; synthetic PointerEvents hid bugs before.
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
  ".webmanifest": "application/manifest+json",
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
const baseUrl = `http://127.0.0.1:${server.address().port}/?v=6`;

const executablePath = ["/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome",
  "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]
  .find((candidate) => existsSync(candidate));
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : {}),
  args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true,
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
    name: "Tester", stage: "lagoon", money: 500, owned: true,
    pets: ["cat"], land: 6, round: 2, monster: 0, wonOnce: true,
    bankKey: true, bankBox: true, bankTools: true, bankLooted: true,
    started: true, ch2Unlocked: true, ch2Done: false, ch2Puzzle: 3,
    ch2Lagoon: true, ch2Pearls: [0, 1, 2, 3, 4], ch2Challenges: 3,
    ch2Gold: [], ch2MuseumDone: false, ch2IntroSeen: true,
  }));
});
await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
await page.tap("button:has-text('Continue')");
await page.waitForTimeout(3500);

const pos = () => page.evaluate(() => {
  const d = window.__FVM_NEXT;
  const s = d.store.getState();
  return { ...d.playerPosition, stage: s.stage, gold: s.save.ch2Gold.length, toast: s.toast ?? "" };
});
const goStage = async (stage, spawn) => {
  await page.evaluate(([name, at]) => {
    window.__FVM_NEXT.store.getState().goToStage(name, at, 0);
  }, [stage, spawn]);
  await page.waitForTimeout(2500);
};

const cdp = await context.newCDPSession(page);
const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
// Drag joystick in a screen direction: dx,dy in [-1,1] (up = forward).
const drag = async (dx, dy, holdMs) => {
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox();
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx + dx * i * 10, y: cy + dy * i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  await page.waitForTimeout(holdMs);
  await touch("touchEnd", []);
  await page.waitForTimeout(400);
};

// Enter museum exactly as the lagoon door does: spawn [0,1.2,11].
await goStage("museum", [0, 1.2, 11]);
const entry = await pos();
await drag(0, -1, 2200);
const forward = await pos();
check("museum entry spawn can move forward", entry.z - forward.z > 1.5,
  `z ${entry.z.toFixed(1)} -> ${forward.z.toFixed(1)}`);
await page.screenshot({ path: join(shotsDir, "museum-fix-entry.png") });

// All four directions from a clear spot in room 1.
await goStage("museum", [0, 1.2, 8]);
let before = await pos(); await drag(-1, 0, 1400); let after = await pos();
check("museum move left", before.x - after.x > 0.8, `x ${before.x.toFixed(1)} -> ${after.x.toFixed(1)}`);
before = await pos(); await drag(1, 0, 2600); after = await pos();
check("museum move right", after.x - before.x > 0.8, `x ${before.x.toFixed(1)} -> ${after.x.toFixed(1)}`);
before = await pos(); await drag(0, 1, 1400); after = await pos();
check("museum move back", after.z - before.z > 0.8, `z ${before.z.toFixed(1)} -> ${after.z.toFixed(1)}`);

// Walk the centre aisle to the gold vault (rooms 2 and 3, exhibits
// either side). Guards may catch and gently reset to z=11; retry.
let reachedGold = false;
let sawGuardReset = false;
for (let attempt = 0; attempt < 6 && !reachedGold; attempt += 1) {
  await goStage("museum", [0, 1.2, 11]);
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox();
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  let lastZ = 11;
  for (let tick = 0; tick < 90; tick += 1) {
    await page.waitForTimeout(250);
    const p = await pos();
    if (p.z > lastZ + 3) sawGuardReset = true; // teleported back to entry
    lastZ = p.z;
    if (p.gold > 0 || p.z < -7.5) { reachedGold = true; break; }
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(500);
}
const goldPos = await pos();
check("museum reach gold vault + collect", reachedGold && goldPos.gold > 0,
  `z ${goldPos.z.toFixed(1)} gold ${goldPos.gold}`);
await page.screenshot({ path: join(shotsDir, "museum-fix-gold.png") });
console.log(`guard reset observed during aisle walks: ${sawGuardReset}`);

// Guard catch gentle reset, then move again: stand in guard 1's lane
// (z=2.5) until seen, or accept reset already observed above.
if (!sawGuardReset) {
  await goStage("museum", [0, 1.2, 2.5]);
  for (let tick = 0; tick < 60 && !sawGuardReset; tick += 1) {
    await page.waitForTimeout(300);
    const p = await pos();
    if (p.z > 8) sawGuardReset = true;
  }
}
check("guard catch gentle reset to entry", sawGuardReset);
before = await pos(); await drag(0, -1, 1800); after = await pos();
check("move again after guard reset", before.z - after.z > 1,
  `z ${before.z.toFixed(1)} -> ${after.z.toFixed(1)}`);

// Escape out the back: USE at the door interactable (0,0,12).
await goStage("museum", [0, 1.2, 11]);
await page.waitForTimeout(800);
await page.tap("button:has-text('USE')");
await page.waitForTimeout(2500);
const escaped = await pos();
check("museum escape to lagoon", escaped.stage === "lagoon", escaped.stage);

// Interior audit: same square-boundary trap in other stages.
const audits = [
  ["bank", [0, 1.2, 10], "bank entry moves forward"],
  ["inside", [0, 1.2, 6], "inside house moves forward"],
  ["temple", [0, 1.2, 10], "temple entry moves forward"],
  ["police", [0, 1.2, 10], "police station moves forward"],
  ["building", [0, 1.2, 12], "abandoned building moves forward"],
  ["world", [0, 1.2, 6], "world path moves forward"],
];
for (const [stage, spawn, label] of audits) {
  await goStage(stage, spawn);
  const b = await pos(); await drag(0, -1, 2000); const a = await pos();
  check(label, b.z - a.z > 1.2, `z ${b.z.toFixed(1)} -> ${a.z.toFixed(1)}`);
}
// Gummy's house: tour waypoint z=-21 was on the old z=-21 wall.
await page.evaluate(() => window.__FVM_NEXT.store.getState()
  .patchSave({ ch2Done: true, ch3Step: 1, ch3Done: false }));
await goStage("snow", [0, 1.2, -14]);
before = await pos(); await drag(0, -1, 3200); after = await pos();
check("gummy house reaches tour depth", after.z < -19,
  `z ${before.z.toFixed(1)} -> ${after.z.toFixed(1)}`);
await page.screenshot({ path: join(shotsDir, "museum-fix-gummy-house.png") });
// World path: field trigger z<-36 was behind old z=-13 wall; drive
// forward in hops (stage flips to shop at the field).
await goStage("world", [0, 1.2, 6]);
let worldPos = await pos();
for (let hop = 0; hop < 8 && worldPos.stage === "world" && worldPos.z > -30; hop += 1) {
  await drag(0, -1, 2600);
  worldPos = await pos();
}
check("world path passes old z=-13 wall", worldPos.z < -20 || worldPos.stage !== "world",
  `z ${worldPos.z.toFixed(1)} stage ${worldPos.stage}`);

check("zero console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
server.close();
if (failures.length > 0) {
  console.error(`MUSEUM E2E FAILURES: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("MUSEUM E2E ALL PASS");
