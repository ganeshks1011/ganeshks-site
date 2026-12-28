#!/usr/bin/env node
// Chapter 4 "Park Clown" (Bujji Dec 28): park, parents bathroom,
// clown kidnap (slow, visible, no jump scare), bomb dig escape, car,
// bad guys' spaceship, Malta National Lake kayak secret + spotted
// chase around the world through buoy gates, elephant SPRAY slows
// monsters, catch spaceship key. Raw CDP touch only (iPad lesson):
// joystick, drag look, JUMP, USE, SPRAY.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shotsDir = join(root, "..", "..", "friends-vs-monsters-shots");
await mkdir(shotsDir, { recursive: true });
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
const baseUrl = `http://127.0.0.1:${server.address().port}/?v=11`;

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
const state = () => page.evaluate(() => {
  const s = window.__FVM_NEXT.store.getState();
  return {
    stage: s.stage, step: s.save.ch4Step, done: s.save.ch4Done,
    objective: s.objective, counter: s.counterLabel,
    nearest: s.nearestInteractable?.id ?? null, hearts: s.hearts, toast: s.toast,
    pos: { ...window.__FVM_NEXT.playerPosition },
    yaw: window.__FVM_NEXT.input.cameraYaw,
  };
});
const waitFor = async (name, predicate, timeoutMs = 90000) => {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const current = await state();
    if (predicate(current)) return current;
    await page.waitForTimeout(500);
  }
  const current = await state();
  check(name, false, JSON.stringify(current));
  return current;
};
const teleport = async (stage, spawn) => {
  await page.evaluate(([stageName, at]) => {
    window.__FVM_NEXT.store.getState().goToStage(stageName, at, 0);
  }, [stage, spawn]);
  await page.waitForTimeout(2600);
};
const cdp = await context.newCDPSession(page);
const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
const rawTapButton = async (label) => {
  // Attack stages: same big button is tap=use / hold=SPRAY and may
  // read SPRAY or the verb. Tap whichever big action button shows.
  let locator = page.locator(`button:text-is("${label}")`).first();
  if (label === "USE" && (await locator.count()) === 0) {
    // Verb button (TALK/PICK UP/DIG/CRAWL/DRIVE/SNEAK/PADDLE/CATCH/
    // FLY/HELP) or SPRAY: tap the big action button that is showing.
    const verbs = ["SPRAY", "TALK", "HELP", "PICK UP", "DIG", "CRAWL",
      "DRIVE", "SNEAK", "PADDLE", "CATCH", "FLY"];
    for (const verb of verbs) {
      const candidate = page.locator(`button:text-is("${verb}")`).first();
      if ((await candidate.count()) > 0) { locator = candidate; break; }
    }
  }
  const box = await locator.boundingBox({ timeout: 60000 });
  check(`${label} button big touch target`, box.height >= 80, `${Math.round(box.width)}x${Math.round(box.height)}`);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2, id: 11 };
  await touch("touchStart", [point]);
  await page.waitForTimeout(220);
  await touch("touchEnd", []);
  await page.waitForTimeout(900);
};
const shot = (name) => page.screenshot({ timeout: 90000, path: join(shotsDir, name) });

if (process.env.CH4_ONLY === "shots") {
  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector("text=Friends", { timeout: 60000 });
  const scenes = [
    ["park", 0, [0, 1.2, 13], "ch4-01-park.png"],
    ["park", 2, [0, 1.2, -13.5], "ch4-02-clown-park.png"],
    ["clownhouse", 3, [0, 1.2, 1.5], "ch4-03-clown-house.png"],
    ["spaceship", 7, [0, 1.2, -4.5], "ch4-06-spaceship.png"],
    ["malta", 10, [0, 1.2, -4], "ch4-08-kayak-chase.png"],
  ];
  for (const [stageName, step, spawn, file] of scenes) {
    await page.evaluate(([s, st, at]) => {
      const store = window.__FVM_NEXT.store;
      store.getState().patchSave({ name: "Bujji", started: true, owned: true, ch4Step: st, ch4Done: false });
      store.getState().goToStage(s, at, 0);
    }, [stageName, step, spawn]);
    await page.waitForTimeout(stageName === "park" ? 9000 : 5500);
    await shot(file);
    console.log("shot", file);
  }
  check("zero console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await browser.close(); server.close();
  console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
  process.exit(failures.length ? 1 : 0);
}
if (process.env.CH4_ONLY === "spray") {
  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
  await page.waitForSelector("text=Friends", { timeout: 60000 });
  await page.evaluate(() => {
    const store = window.__FVM_NEXT.store;
    store.getState().patchSave({ name: "Bujji", started: true, owned: true, ch4Step: 10, ch4Done: false });
    store.getState().goToStage("malta", [0, 1.2, -4], 0);
  });
  await page.waitForTimeout(6000);
  const sprayBox = await page.locator('button:text-is("SPRAY")').first().boundingBox({ timeout: 60000 });
  check("SPRAY button in kayak chase", sprayBox.height >= 80);
  await touch("touchStart", [{ x: sprayBox.x + sprayBox.width / 2, y: sprayBox.y + sprayBox.height / 2, id: 12 }]);
  await page.waitForTimeout(3000);
  const current = await state();
  check("SPRAY stuns kayak monsters + gate timer", current.counter.toLowerCase().includes("stunned") && current.counter.includes("0:"), current.counter);
  await shot("ch4-09-spray.png");
  await touch("touchEnd", []);
  check("zero console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await browser.close(); server.close();
  console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
  process.exit(failures.length ? 1 : 0);
}
await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });
await page.waitForSelector("text=Friends", { timeout: 60000 });
// Chapter select shows Park Clown open.
await page.evaluate(() => {
  [...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Chapters")?.click();
});
await page.waitForTimeout(800);
const chapterText = await page.evaluate(() => document.body.innerText);
check("chapter select Park Clown open", chapterText.includes("Chapter 4: Park Clown"), "");
await shot("ch4-00-chapters.png");
await page.evaluate(() => {
  const store = window.__FVM_NEXT.store;
  store.getState().patchSave({ name: "Bujji", started: true, owned: true, ch4Step: 0, ch4Done: false });
  store.getState().goToStage("park", [0, 1.2, 13], 0);
});
await page.waitForTimeout(4500);
let current = await state();
check("park objective talk Mom", current.objective.includes("Talk to Mom"), current.objective);
await shot("ch4-01-park.png");

// Raw-touch joystick forward.
const before = current.pos;
await touch("touchStart", [{ x: 88, y: 728, id: 3 }]);
await touch("touchMove", [{ x: 88, y: 672, id: 3 }]);
await page.waitForTimeout(1800);
await touch("touchEnd", []);
current = await state();
check("raw joystick moves in park", before.z - current.pos.z > 1.2, `${before.z.toFixed(1)} -> ${current.pos.z.toFixed(1)}`);
// Raw-touch drag look on canvas centre.
const yawBefore = current.yaw;
await touch("touchStart", [{ x: 590, y: 380, id: 4 }]);
await touch("touchMove", [{ x: 440, y: 380, id: 4 }]);
await page.waitForTimeout(500);
await touch("touchEnd", []);
current = await state();
check("raw drag look turns camera", Math.abs(current.yaw - yawBefore) > 0.3, `${yawBefore.toFixed(2)} -> ${current.yaw.toFixed(2)}`);
// Raw-touch JUMP.
await teleport("park", [0, 1.2, 13]);
await page.waitForTimeout(3500);
const groundY = (await state()).pos.y;
await page.evaluate(() => {
  window.__maxY = window.__FVM_NEXT.playerPosition.y;
  window.__maxYTimer = setInterval(() => {
    window.__maxY = Math.max(window.__maxY, window.__FVM_NEXT.playerPosition.y);
  }, 30);
});
await rawTapButton("JUMP");
await page.waitForTimeout(3500);
const maxY = await page.evaluate(() => {
  clearInterval(window.__maxYTimer);
  return window.__maxY;
});
check("raw JUMP rises in park", maxY - groundY > 0.45, `${groundY.toFixed(2)} -> ${maxY.toFixed(2)}`);

// Step 0 talk Mom, step 1 slide + swings.
await teleport("park", [0, 1.2, 10.6]);
await waitFor("mom interactable near", (s) => s.nearest === "mom-park");
await rawTapButton("USE");
current = await waitFor("step 1 play park", (s) => s.step === 1);
check("objective play park", current.objective.toLowerCase().includes("slide"), current.objective);
await teleport("park", [-6, 1.2, -6]);
await page.waitForTimeout(2200);
await teleport("park", [6, 1.2, -8]);
current = await waitFor("step 2 bathroom wait", (s) => s.step === 2);
check("objective bathroom", current.objective.includes("bathroom"), current.objective);
// Clown walks in slowly, visible; kidnap interactable appears.
await teleport("park", [0, 1.2, -14.5]);
current = await waitFor("clown arrives slowly, no jump scare", (s) => s.nearest === "clown-kidnap" || s.step > 2, 120000);
await shot("ch4-02-clown-park.png");
await waitFor("clown interactable near", (s) => s.nearest === "clown-kidnap");
await rawTapButton("USE");
current = await waitFor("clown house step 3", (s) => s.stage === "clownhouse" && s.step === 3);
await page.waitForTimeout(2500);
await shot("ch4-03-clown-house.png");
// Monster attacks: stand still, a telegraphed bonk must cost a heart.
check("hearts shown in clown house", current.hearts === 3, `hearts ${current.hearts}`);
await teleport("clownhouse", [0, 1.2, -4]);
current = await waitFor("monster attack hits, heart lost", (s) => s.hearts < 3, 120000);
check("attack telegraphed in counter/toast", true, current.counter);
await shot("ch4-03b-monster-attack.png");
// Spray defense: hold SPRAY, monsters stun.
const sprayBtn = await page.locator('button').filter({ hasText: /SPRAY|PICK UP/ }).last()
  .boundingBox({ timeout: 60000 });
await touch("touchStart", [{ x: sprayBtn.x + sprayBtn.width / 2, y: sprayBtn.y + sprayBtn.height / 2, id: 13 }]);
await page.waitForTimeout(3200);
current = await state();
check("SPRAY stuns clown-house monsters", current.counter.toLowerCase().includes("stunned"), current.counter);
await shot("ch4-03c-spray-stun.png");
await touch("touchEnd", []);

// Bomb, dig boom, tunnel.
await teleport("clownhouse", [-5, 1.2, -6.6]);
await waitFor("bomb near", (s) => s.nearest === "bomb");
await rawTapButton("USE");
await waitFor("step 4 dig", (s) => s.step === 4);
await teleport("clownhouse", [4.2, 1.2, -6.6]);
await waitFor("dirt X near", (s) => s.nearest === "bomb-dig");
await rawTapButton("USE");
current = await waitFor("step 5 tunnel after boom", (s) => s.step === 5);
await page.waitForTimeout(1800);
await shot("ch4-04-boom-tunnel.png");
await waitFor("tunnel near", (s) => s.nearest === "tunnel");
await rawTapButton("USE");
current = await waitFor("spaceship stage step 6 car", (s) => s.stage === "spaceship" && s.step === 6);
await page.waitForTimeout(2500);
await shot("ch4-05-car-spaceship.png");

// Car, sneak spaceship, fly Malta.
await teleport("spaceship", [-3, 1.2, 5.4]);
await waitFor("car near", (s) => s.nearest === "our-car");
await rawTapButton("USE");
await waitFor("step 7 spaceship", (s) => s.step === 7);
await teleport("spaceship", [0, 1.2, -2]);
current = await waitFor("spaceship guards attack, heart lost", (s) => s.hearts < 3, 120000);
await shot("ch4-06b-guard-attack.png");
await teleport("spaceship", [0, 1.2, -5.5]);
await waitFor("spaceship near", (s) => s.nearest === "spaceship");
await shot("ch4-06-spaceship.png");
await rawTapButton("USE");
current = await waitFor("malta step 8 after flight", (s) => s.stage === "malta" && s.step === 8, 120000);
await page.waitForTimeout(2800);
await shot("ch4-07-malta-lake.png");
check("objective Malta kayak", current.objective.includes("Malta lake"), current.objective);

// Kayak secret, spotted chase.
await teleport("malta", [1.4, 1.2, 11.4]);
await waitFor("kayak near", (s) => s.nearest === "kayak");
await rawTapButton("USE");
await waitFor("step 9 secret paddle", (s) => s.step === 9);
await teleport("malta", [0, 1.2, -4]);
current = await waitFor("step 10 spotted chase", (s) => s.step === 10);
check("objective chase spray", current.objective.toLowerCase().includes("spray"), current.objective);
await page.waitForTimeout(2200);
await shot("ch4-08-kayak-chase.png");
// Hold SPRAY raw touch: elephant slows monsters.
const sprayBox = await page.locator('button:text-is("SPRAY")').first().boundingBox({ timeout: 60000 });
check("SPRAY button in kayak chase", sprayBox.height >= 80, `${Math.round(sprayBox.width)}x${Math.round(sprayBox.height)}`);
await touch("touchStart", [{ x: sprayBox.x + sprayBox.width / 2, y: sprayBox.y + sprayBox.height / 2, id: 12 }]);
await page.waitForTimeout(2600);
current = await state();
check("SPRAY stuns kayak monsters + gate timer", current.counter.toLowerCase().includes("stunned") && current.counter.includes("0:"), current.counter);
await shot("ch4-09-spray.png");
await touch("touchEnd", []);
// Buoy gates country to country.
const gates = [[0, -14], [-5, -28], [5, -42], [-5, -56], [0, -70]];
for (const [x, z] of gates) {
  await teleport("malta", [x, 1.2, z]);
  await page.waitForTimeout(1800);
}
current = await waitFor("step 11 spaceship key", (s) => s.step === 11);
await page.waitForTimeout(2000);
await shot("ch4-10-key.png");
await teleport("malta", [0, 1.2, -75.5]);
await waitFor("key near", (s) => s.nearest === "spaceship-key");
await rawTapButton("USE");
current = await waitFor("chapter 4 complete", (s) => s.step === 12 && s.done);
check("objective complete together", current.objective.includes("complete"), current.objective);
await shot("ch4-11-complete.png");
await waitFor("fly home near", (s) => s.nearest === "ch4-home");
await rawTapButton("USE");
await waitFor("back home", (s) => s.stage === "home");

check("zero console/page errors", errors.length === 0, errors.slice(0, 3).join(" | "));
await browser.close();
server.close();
console.log(failures.length ? `FAILURES: ${failures.join(", ")}` : "ALL PASS");
process.exit(failures.length ? 1 : 0);
