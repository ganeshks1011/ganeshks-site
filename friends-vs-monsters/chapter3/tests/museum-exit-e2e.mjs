#!/usr/bin/env node
// Museum exit findability (Bujji Dec 27: got all 10 gold, "how do I get
// out" / "I don't see it"). The exit was an invisible interactable.
// Now: labeled glowing EXIT door always; after 10/10 objective banner,
// bouncing arrow, light beam, floor chevrons, generous USE radius.
// Raw CDP touch like a real iPad.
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
const baseUrl = `http://127.0.0.1:${server.address().port}/?v=7`;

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

// Seed: all 10 gold collected, museum done, standing in the museum.
await page.addInitScript(() => {
  localStorage.setItem("friends-vs-monsters-v1", JSON.stringify({
    name: "Tester", stage: "museum", money: 1000, owned: true,
    pets: ["cat"], land: 6, round: 2, monster: 0, wonOnce: true,
    bankKey: true, bankBox: true, bankTools: true, bankLooted: true,
    started: true, ch2Unlocked: true, ch2Done: false, ch2Puzzle: 3,
    ch2Lagoon: true, ch2Pearls: [0, 1, 2, 3, 4], ch2Challenges: 3,
    ch2Gold: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ch2MuseumDone: true, ch2IntroSeen: true,
  }));
});
await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
await page.tap("button:has-text('Continue')", { timeout: 15000 }).catch(async () => {
  await page.evaluate(() => [...document.querySelectorAll("button")]
    .find((b) => b.textContent.includes("Continue"))?.click());
});
await page.waitForTimeout(3500);

const state = () => page.evaluate(() => {
  const d = window.__FVM_NEXT;
  const s = d.store.getState();
  return {
    ...d.playerPosition, stage: s.stage, gold: s.save.ch2Gold.length,
    objective: s.objective, nearest: s.nearestInteractable?.label ?? "",
  };
});
const goStage = async (stage, spawn, yaw) => {
  await page.evaluate(([name, at, facing]) => {
    window.__FVM_NEXT.store.getState().goToStage(name, at, facing);
  }, [stage, spawn, yaw]);
  await page.waitForTimeout(2800);
};
const cdp = await context.newCDPSession(page);
const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
const dragForward = async (holdMs) => {
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox();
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

// At the gold vault (north end), turned to face the exit (south):
// objective must say escape, EXIT glow visible in screenshot.
await goStage("museum", [0, 1.2, -7], Math.PI);
let s = await state();
check("objective after 10/10 says escape out the back door",
  s.objective.includes("Escape out the back door"), s.objective);
check("EXIT sign rendered", await page.locator("text=EXIT").count() > 0);
await page.screenshot({ path: join(shotsDir, "museum-exit-from-vault.png") });

// Follow the centre aisle south with raw touch until the USE prompt
// appears (generous radius: z > 7.1). Guards may gently reset to the
// entry (z=11, already inside the radius) — that also passes.
// One continuous raw-touch drag south down the aisle. Release as soon
// as inside the generous radius (z > 7.1) or guard-reset to the entry
// (z = 11, also inside it) before the flipped facing walks us north.
{
  const joy = await page.locator("[aria-label='Move joystick']").boundingBox();
  const cx = joy.x + joy.width / 2, cy = joy.y + joy.height / 2;
  await touch("touchStart", [{ x: cx, y: cy, id: 1 }]);
  for (let i = 1; i <= 5; i += 1) {
    await touch("touchMove", [{ x: cx, y: cy - i * 10, id: 1 }]);
    await page.waitForTimeout(70);
  }
  let lastZ = -7;
  for (let tick = 0; tick < 160; tick += 1) {
    await page.waitForTimeout(300);
    s = await state();
    if (s.z > 7.1 || s.z > lastZ + 4) break;
    lastZ = s.z;
  }
  await touch("touchEnd", []);
  await page.waitForTimeout(500);
  console.log(`aisle walk ended z ${s.z.toFixed(1)}`);
}
await page.waitForFunction(
  () => window.__FVM_NEXT.store.getState().nearestInteractable?.label
    .includes("Escape out the back door"),
  null, { timeout: 30000 },
).catch(() => {});
s = await state();
const prompt = s.nearest;
check("USE prompt appears before reaching the door",
  prompt.includes("Escape out the back door"), `z ${s.z.toFixed(1)} "${prompt}"`);
await page.screenshot({ path: join(shotsDir, "museum-exit-prompt.png") });

// Raw CDP touch on USE (touchstart queues use; click does not).
// Retry: a guard catch can clear nearest between prompt and tap.
for (let attempt = 0; attempt < 4; attempt += 1) {
  const box = await page.locator("button:has-text('USE')").boundingBox();
  const ux = box.x + box.width / 2, uy = box.y + box.height / 2;
  await touch("touchStart", [{ x: ux, y: uy, id: 2 }]);
  await page.waitForTimeout(250);
  await touch("touchEnd", []);
  await page.waitForTimeout(3000);
  s = await state();
  if (s.stage === "lagoon") break;
  await page.waitForFunction(
    () => window.__FVM_NEXT.store.getState().nearestInteractable?.label
      .includes("Escape out the back door"),
    null, { timeout: 20000 },
  ).catch(() => {});
}
check("USE at exit escapes to lagoon (turtle)", s.stage === "lagoon", s.stage);

// Before 10/10: exit door still visible and labeled, objective is steal.
await page.evaluate(() => window.__FVM_NEXT.store.getState()
  .patchSave({ ch2Gold: [0, 1, 2], ch2MuseumDone: false }));
await goStage("museum", [0, 1.2, 8], Math.PI);
await page.waitForFunction(
  () => window.__FVM_NEXT.store.getState().nearestInteractable?.label
    .includes("EXIT door"),
  null, { timeout: 30000 },
).catch(() => {});
s = await state();
check("objective before 10/10 is steal gold", s.objective.includes("Steal"), s.objective);
check("EXIT sign visible before 10/10", await page.locator("text=EXIT").count() > 0);
check("leave prompt labeled before 10/10",
  s.nearest.includes("EXIT door"), `"${s.nearest}" z ${s.z.toFixed(1)}`);
await page.screenshot({ path: join(shotsDir, "museum-exit-before-gold.png") });

check("zero console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
server.close();
if (failures.length > 0) {
  console.error(`MUSEUM EXIT E2E FAILURES: ${failures.join(", ")}`);
  process.exit(1);
}
console.log("MUSEUM EXIT E2E ALL PASS");
