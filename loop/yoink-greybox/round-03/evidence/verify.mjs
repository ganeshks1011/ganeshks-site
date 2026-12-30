// YOINK greybox verification: screenshots + auto-mode assertions.
// Run: node loop/yoink-greybox/round-03/evidence/verify.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const evidenceDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(evidenceDir, '../../../..');
const { chromium } = require(path.join(
  repoRoot, 'friends-vs-monsters/chapter3/node_modules/playwright-core'));
const EXECUTABLE = path.join(process.env.HOME,
  '.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const filePath = path.join(repoRoot, urlPath);
  if (!filePath.startsWith(repoRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/games/yoink/index.html`;

const consoleErrors = [];
const shots = [];
async function shot(page, name) {
  const file = path.join(evidenceDir, name);
  await page.screenshot({ path: file });
  shots.push(name);
  console.log('shot', name);
}
function watchErrors(page, label) {
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(`[${label}] ${msg.text()}`);
  });
  page.on('pageerror', err => consoleErrors.push(`[${label}] pageerror: ${err.message}`));
}

const browser = await chromium.launch({ executablePath: EXECUTABLE });
const results = { base, assertions: {}, states: {}, consoleErrors, shots };

// --- static scene screenshots ---
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
watchErrors(mobile, 'mobile');
await mobile.goto(base, { waitUntil: 'load' });
await mobile.waitForTimeout(1150);
await shot(mobile, '01-mobile-first-touch-hint.png');
await mobile.goto(`${base}?scene=2`, { waitUntil: 'load' });
await mobile.waitForTimeout(700);
await shot(mobile, '02-mobile-goal2-lamp.png');
await mobile.goto(`${base}?scene=3`, { waitUntil: 'load' });
await mobile.waitForTimeout(700);
await shot(mobile, '03-mobile-goal3-wrap-setup.png');

await mobile.goto(base, { waitUntil: 'load' });
await mobile.waitForTimeout(3000);
results.idleFps = (await mobile.evaluate(() => window.__yoink.state())).fps;
console.log('idle fps (headless)', results.idleFps);
const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });
watchErrors(desktop, 'desktop');
await desktop.goto(base, { waitUntil: 'load' });
await desktop.waitForTimeout(900);
await shot(desktop, '04-desktop-initial.png');
await desktop.close();

// --- auto playthrough with milestone screenshots ---
const auto = await browser.newPage({ viewport: { width: 390, height: 844 } });
watchErrors(auto, 'auto');
await auto.goto(`${base}?auto=1`, { waitUntil: 'load' });
const captured = new Set();
const deadline = Date.now() + 70000;
let state = null;
let maxTensionSeen = 0;
let wrapSeen = false;
let handMinX = Infinity, handMaxX = -Infinity;
while (Date.now() < deadline) {
  state = await auto.evaluate(() => window.__yoink.state());
  maxTensionSeen = Math.max(maxTensionSeen, state.tension);
  if (state.wrapped) wrapSeen = true;
  handMinX = Math.min(handMinX, state.hand.x); handMaxX = Math.max(handMaxX, state.hand.x);
  const milestones = [
    ['mid-stretch', state.tension > 0.45 && state.grabbed === 'donut', '05-auto-mid-stretch.png'],
    ['donut-eaten', state.donutsEaten >= 1, '06-auto-donut-eaten.png'],
    ['goal2', state.goal === 2, '07-auto-goal2.png'],
    ['lamp-stretch', state.grabbed === 'lamp' && state.tension > 0.45, '08-auto-lamp-stretch.png'],
    ['airborne', state.goal === 2 && !state.grounded && state.miso.x > 150 && state.miso.x < 275 && state.miso.y < 510, '08b-auto-airborne.png'],
    ['bell-ringing', state.bellRung && state.bellSwing > 0.25, '08c-auto-bell-ringing.png'],
    ['goal3', state.goal === 3, '09-auto-goal3.png'],
    ['wrap-active', state.wrapped && state.grabbed === 'crate', '10-auto-wrap-active.png'],
    ['key-free', state.crateMoved >= 68, '11-auto-crate-moved-key-free.png'],
    ['won', state.won, '12-auto-win.png'],
  ];
  for (const [key, condition, file] of milestones) {
    if (condition && !captured.has(key)) {
      captured.add(key);
      await shot(auto, file);
    }
  }
  if (state.won) break;
  await auto.waitForTimeout(35);
}
await auto.waitForTimeout(600);
state = await auto.evaluate(() => window.__yoink.state());
results.states.final = state;
results.maxTensionSeen = Number(maxTensionSeen.toFixed(3));
results.wrapSeen = wrapSeen;
results.assertions = {
  donutsEatenIs3: state.donutsEaten === 3,
  bellRung: state.bellRung === true,
  crateMovedPastThreshold: state.crateMoved >= 68,
  wrapWasUsed: state.wrapUsed === true && wrapSeen,
  keyGot: state.keyGot === true,
  won: state.won === true,
  zeroConsoleErrors: consoleErrors.length === 0,
  airborneCaptured: captured.has('airborne'),
  bellRingingCaptured: captured.has('bell-ringing'),
  donutEatenCaptured: captured.has('donut-eaten'),
  handWithinSafeRect: handMinX >= 68 && handMaxX <= 352,
  popupsClearedOnWin: state.popupCount === 0,
};
// --- real pointer input: a direct (unwrapped) crate pull must NOT free the key ---
const direct = await browser.newPage({ viewport: { width: 390, height: 844 } });
watchErrors(direct, 'direct');
await direct.goto(`${base}?scene=3`, { waitUntil: 'load' });
await direct.waitForTimeout(600);
const scale = Math.min(390 / 420, 844 / 724);
const offsetY = (844 - 724 * scale) / 2;
const toScreen = (x, y) => [x * scale, offsetY + y * scale];
let [sx, sy] = toScreen(290, 611); // press so the hand target lands on the crate
await direct.mouse.move(sx, sy);
await direct.mouse.down();
await direct.waitForTimeout(450);
[sx, sy] = toScreen(64, 620); // drag hard left, no wrap
await direct.mouse.move(sx, sy, { steps: 18 });
await direct.waitForTimeout(500);
const directMid = await direct.evaluate(() => window.__yoink.state());
await shot(direct, '13-direct-pull-no-wrap.png');
await direct.mouse.up();
await direct.waitForTimeout(1600);
const directAfter = await direct.evaluate(() => window.__yoink.state());
results.states.directPullMid = directMid;
results.states.directPullAfter = directAfter;
results.assertions.directPullGrabbedCrate = directMid.grabbed === 'crate' && !directMid.wrapped;
results.assertions.directPullInsufficient = directAfter.crateMoved < 68;
results.assertions.directPullDragsMiso = directAfter.miso.x > 110;
results.assertions.keyTipClears48px = directMid.keyX !== null && (420 - (directMid.keyX + 33)) * scale >= 48;
await direct.close();

results.pass = Object.values(results.assertions).every(Boolean);
fs.writeFileSync(path.join(evidenceDir, 'verify-log.json'), JSON.stringify(results, null, 2));
const txt = [
  `YOINK greybox verify ${new Date().toISOString()}`,
  `URL: ${base}?auto=1 (390x844) + static scenes`,
  `PASS: ${results.pass}`,
  ...Object.entries(results.assertions).map(([k, v]) => `  ${v ? 'PASS' : 'FAIL'} ${k}`),
  `final state: ${JSON.stringify(state)}`,
  `maxTensionSeen: ${results.maxTensionSeen}, wrapSeen: ${wrapSeen}, handX range: ${handMinX}..${handMaxX} (safe 68..352)`,
  `fps (headless): idle=${results.idleFps}, final=${state.fps}`,
  `console errors (${consoleErrors.length}): ${consoleErrors.join(' | ') || 'none'}`,
  `screenshots: ${shots.join(', ')}`,
].join('\n');
fs.writeFileSync(path.join(evidenceDir, 'verify-log.txt'), txt + '\n');
console.log(txt);
await browser.close();
server.close();
process.exit(results.pass ? 0 : 1);
