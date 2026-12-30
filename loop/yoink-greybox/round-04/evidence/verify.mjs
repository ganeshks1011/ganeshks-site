// YOINK y20261230-5 r3 verification: 12 sweets, 3 materials, air-yoink,
// perfect/clean style system, reviewer R2 P0/P1 fixes.
// Deliberate banner copy changes asserted here (behaviour, not stale
// strings): air-yoink 'Grab the lamp, then let go!' -> mid-air
// 'Grab the lollipop mid-air!'; wrap '1. Wrap the post' ->
// '2. Pull the crate' (was 'Wrapped! Now pull!').
// Run: node loop/yoink-greybox/round-04/evidence/verify.mjs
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
  await page.screenshot({ path: path.join(evidenceDir, name) });
  shots.push(name);
  console.log('shot', name);
}
function watchErrors(page, label) {
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(`[${label}] ${msg.text()}`);
  });
  page.on('pageerror', err => consoleErrors.push(`[${label}] pageerror: ${err.message}`));
}
const state = page => page.evaluate(() => window.__yoink.state());
const scale = Math.min(390 / 420, 844 / 724);
const offsetY = (844 - 724 * scale) / 2;
const toScreen = (x, y) => [x * scale, offsetY + y * scale];

const browser = await chromium.launch({ executablePath: EXECUTABLE });
const results = { base, assertions: {}, states: {}, consoleErrors, shots };

// --- static scenes: banner + ghost hint, sweet visible (P1.1) ---
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
watchErrors(mobile, 'mobile');
await mobile.goto(base, { waitUntil: 'load' });
await mobile.waitForTimeout(1500);
results.states.donutStart = await state(mobile);
await shot(mobile, '01-r3-donut-start-subpill.png');
await mobile.goto(`${base}?sweet=3`, { waitUntil: 'load' });
await mobile.waitForTimeout(1300);
results.states.cupcakeStart = await state(mobile);
await shot(mobile, '02-r3-sticky-cupcake-hint.png');
await mobile.goto(`${base}?sweet=4`, { waitUntil: 'load' });
await mobile.waitForTimeout(1300);
results.states.gummyStart = await state(mobile);
await shot(mobile, '03-r3-bouncy-gummy-hint.png');
await mobile.goto(`${base}?sweet=6`, { waitUntil: 'load' });
await mobile.waitForTimeout(1000);
results.states.airStart = await state(mobile);
await shot(mobile, '04-r3-air-yoink-step1-lamp.png');
await mobile.goto(`${base}?sweet=7`, { waitUntil: 'load' });
await mobile.waitForTimeout(1250);
results.states.wrapStart = await state(mobile);
await shot(mobile, '05-r3-wrap-step1-post.png');
await mobile.goto(`${base}?sweet=10`, { waitUntil: 'load' });
await mobile.waitForTimeout(1400);
await shot(mobile, '06-r3-candy-jar.png');
await mobile.goto(`${base}?sweet=12`, { waitUntil: 'load' });
await mobile.waitForTimeout(1400);
results.states.cakeStart = await state(mobile);
await shot(mobile, '07-r3-final-cake-feast.png');
await mobile.goto(`${base}?sweet=5`, { waitUntil: 'load' });
await mobile.waitForTimeout(3300); // ghost arc landing phase + banner persists
results.states.launchIdle = await state(mobile);
await shot(mobile, '08-r3-icecream-launch-no-pink-face.png');
await mobile.close();

const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });
watchErrors(desktop, 'desktop');
await desktop.goto(`${base}?sweet=6`, { waitUntil: 'load' });
await desktop.waitForTimeout(1400);
await shot(desktop, '09-r3-desktop-air-intro.png');
await desktop.close();

// --- auto playthrough: all 12 sweets incl. materials + air-yoink ---
const auto = await browser.newPage({ viewport: { width: 390, height: 844 } });
watchErrors(auto, 'auto');
await auto.goto(`${base}?auto=1`, { waitUntil: 'load' });
const captured = new Set();
const bannersSeen = new Set();
let st = null;
let wrapSeen = false, crossedSeen = false, maxCrateMoved = 0;
let maxPopupCount = 0, subPillGoneAfterFirst = false;
let perfectArmMode = null, normalArmMode = null, celebrationStack = null;
const bigPopupsSeen = [];
let donutAngleMin = 0, donutAngleMax = 0, lastEaten = 0;
let handMinX = Infinity, handMaxX = -Infinity;
const deadline = Date.now() + 150000;
while (Date.now() < deadline) {
  st = await state(auto);
  bannersSeen.add(st.bannerText);
  maxPopupCount = Math.max(maxPopupCount, st.popupCount);
  for (const pop of st.popups) {
    if (pop.big && !bigPopupsSeen.some(q => q.text === pop.text)) {
      bigPopupsSeen.push(pop);
    }
  }
  if (st.sweetsEaten >= 1 && st.subPillVisible === false) {
    subPillGoneAfterFirst = true;
  }
  if (st.wrapped) wrapSeen = true;
  if (st.crossedGap) crossedSeen = true;
  maxCrateMoved = Math.max(maxCrateMoved, st.crateMoved);
  handMinX = Math.min(handMinX, st.hand.x); handMaxX = Math.max(handMaxX, st.hand.x);
  if (st.sweetIndex === 2 && st.sweetAngle !== null) {
    donutAngleMin = Math.min(donutAngleMin, st.sweetAngle);
    donutAngleMax = Math.max(donutAngleMax, st.sweetAngle);
  }
  const milestones = [
    ['air-yoink', st.sweetIndex === 6 && !st.grounded && st.slowMoUsed > 0, '14-r3-auto-air-yoink-slowmo.png'],
    ['normal-stretch', st.tension > 0.28 && st.tension < 0.5 && st.grabbed === 'donut' && st.armMode === 'pink', '10-r3-auto-normal-stretch-pink.png'],
    ['sticky-peel', st.grabbed === 'cupcake' && st.tension > 0.12, '11-r3-auto-sticky-peel.png'],
    ['gummy-bank', st.currentSweet === 'gummy' && st.sweetBanked, '12-r3-auto-gummy-bank.png'],
    ['airborne', st.sweetIndex === 5 && !st.grounded && st.miso.x > 150 && st.miso.x < 290 && st.miso.y < 510, '13-r3-auto-airborne-launch.png'],
    ['perfect', st.inPerfectBand && !!st.grabbed, '15-r3-auto-perfect-gold.png'],
    ['wrap-active', st.wrapped && st.grabbed === 'crate', '16-r3-auto-wrap-active.png'],
    ['jar-pull', st.grabbed === 'jar' && st.tension > 0.4, '17-r3-auto-jar-pull.png'],
    ['won', st.won, '18-r3-auto-win-end-card.png'],
  ];
  for (const [key, condition, file] of milestones) {
    if (condition && !captured.has(key)) {
      captured.add(key);
      if (key === 'perfect') perfectArmMode = st.armMode;
      if (key === 'normal-stretch') normalArmMode = st.armMode;
      await shot(auto, file);
    }
  }
  if (st.sweetsEaten > lastEaten) lastEaten = st.sweetsEaten;
  // Celebration: big PERFECT word + one combined score line, banner
  // still visible (dimmed). Capture the exact stack being asserted.
  if (!captured.has('celebration') &&
      st.popups.some(pop => pop.big && pop.text.startsWith('PERFECT')) &&
      st.popups.some(pop => !pop.big && pop.text.includes('Clean'))) {
    captured.add('celebration');
    celebrationStack = {
      texts: st.popupTexts, bannerVisible: st.bannerVisible,
      bannerDimmed: st.bannerDimmed, popups: st.popups,
    };
    await auto.waitForTimeout(240); // let the big word reach full size
    await shot(auto, '19-r3-auto-perfect-celebration.png');
  }
  if (st.won) break;
  await auto.waitForTimeout(12);
}
await auto.waitForTimeout(700);
st = await state(auto);
results.states.final = st;
results.bannersSeen = [...bannersSeen];
results.donutAngleRange = [donutAngleMin, donutAngleMax];
if (!captured.has('air-yoink')) {
  // Dedicated capture: screenshot calls in the main loop can block the
  // brief slow-mo window, so re-run just the air intro and poll fast.
  const airPage = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watchErrors(airPage, 'air-capture');
  await airPage.goto(`${base}?sweet=6&auto=1`, { waitUntil: 'load' });
  const airDeadline = Date.now() + 60000;
  while (Date.now() < airDeadline && !captured.has('air-yoink')) {
    const ast = await state(airPage);
    if (!ast.grounded && ast.slowMoUsed > 0) {
      captured.add('air-yoink');
      await shot(airPage, '14-r3-auto-air-yoink-slowmo.png');
      break;
    }
    if (ast.sweetsEaten > 6) break;
    await airPage.waitForTimeout(8);
  }
  await airPage.close();
}
const EXPECTED = ['donut', 'donut', 'cupcake', 'gummy', 'icecream', 'lollipop',
  'cupcake', 'gummy', 'cupcake', 'jar', 'icecream', 'cake'];
results.bigPopupsSeen = bigPopupsSeen;
results.celebrationStack = celebrationStack;
const donutGhost = results.states.donutStart.ghostHand;
const cakeState = results.states.cakeStart;
const endCard = st.endCard;
const expectedTitle = endCard && (endCard.stars === 3 ? 'Sweet Legend!' :
  endCard.stars === 2 ? 'Yoink Pro!' : 'Sweet Tooth!');
results.assertions = {
  versionIs5: st.version === 'y20261230-5',
  all12SweetsEaten: st.sweetsEaten === 12 && st.sweetCount === 12,
  sweetsInOrder: JSON.stringify(st.eatenKinds) === JSON.stringify(EXPECTED),
  rollingDonutRotates: (donutAngleMax - donutAngleMin) > 0.7,
  stickyPeelSeen: st.peelSeen === true,
  gummyBankSeen: st.bankSeen === true,
  launchUsed: st.launchUsed === true && crossedSeen,
  airYoinkSuccess: st.airYoinkSeen === true && captured.has('air-yoink'),
  slowMoCapped: st.maxSlowMoUsed > 0 && st.maxSlowMoUsed <= 0.81,
  wrapUsed: st.wrapUsedEver === true && wrapSeen && maxCrateMoved >= 68,
  perfectBandRelease: st.perfectSeen === true && captured.has('perfect'),
  cleanCatchSeen: st.cleanSeen === true,
  bestComboBuilt: st.bestCombo >= 2,
  bannerPullBackSwap: bannersSeen.has('Pull back. Let go!'),
  bannerAirStep1: results.states.airStart.bannerText === 'Grab the lamp, then let go!' &&
    results.states.airStart.glowTarget === 'lamp' &&
    results.states.airStart.dimmedSweetAlpha === 0.6,
  bannerAirStep2: bannersSeen.has('Grab the lollipop mid-air!'),
  bannerWrapStep1: results.states.wrapStart.bannerText === '1. Wrap the post' &&
    results.states.wrapStart.glowTarget === 'post' &&
    results.states.wrapStart.dimmedSweetAlpha === 0.6,
  bannerWrapStep2: bannersSeen.has('2. Pull the crate'),
  bannerPersistentAfterIdle: results.states.launchIdle.bannerVisible === true,
  hintKinds: results.states.airStart.hintKind === 'air' &&
    results.states.wrapStart.hintKind === 'wrap' &&
    results.states.donutStart.hintVisible === true,
  // P0-1: every big word seen is centred and clamped inside the cap
  // (366 world px = ~340 screen px at 390 wide, >=16px side margins).
  bigWordsClamped: bigPopupsSeen.length >= 2 && bigPopupsSeen.every(pop =>
    pop.x === 210 && pop.widthWorld <= 366 &&
    pop.leftEdgeWorld * scale >= 16 &&
    (420 - pop.rightEdgeWorld) * scale >= 16 &&
    pop.fontSize >= 32 && pop.fontSize <= 44),
  // P0-2: first-sweet sub-pill present at start, gone after first yoink.
  firstSweetSubPill: results.states.donutStart.subPillVisible === true &&
    results.states.donutStart.subPillText ===
      "Drag Miso's hand to the donut, then let go!" &&
    subPillGoneAfterFirst === true,
  // P1-3: ghost fingertip offset +30/-26 at the sweet edge, palm
  // clear up-right, ~36px, 75% opacity.
  ghostHandOffset: donutGhost.dx === 30 && donutGhost.dy === -26 &&
    donutGhost.palmDx > donutGhost.dx && donutGhost.palmDy < donutGhost.dy &&
    donutGhost.size === 36 && donutGhost.alpha === 0.75 &&
    results.states.cupcakeStart.ghostHand.dx === 30 &&
    results.states.gummyStart.ghostHand.dy === -26,
  // P1-4: cake is the biggest target (r44, 1.92 draw scale), raised.
  cakeBiggestRaised: cakeState.sweetR === 44 &&
    cakeState.sweetDrawScale > 1.9 && cakeState.sweetY <= 490 &&
    cakeState.ghostHand.dx >= 48, // fingertip pushed out to cake edge
  // P1-6: normal stretch pink, perfect stretch gold.
  armPinkVsGold: normalArmMode === 'pink' && perfectArmMode === 'perfect-gold',
  // P1-8: reward stack never exceeds two labels; celebration shot
  // has big word + combined line with the banner still visible.
  rewardStackMax2: maxPopupCount <= 2 && celebrationStack !== null &&
    celebrationStack.texts.length === 2 &&
    celebrationStack.bannerVisible === true,
  // P1-7: end card one truth.
  endCardCoherent: !!endCard && endCard.title === expectedTitle &&
    endCard.score === st.score &&
    endCard.comboLabel === `best combo ${st.bestCombo} in a row` &&
    endCard.bestCombo === st.bestCombo &&
    endCard.playAgainGap >= 16 &&
    endCard.card.y + endCard.card.h < endCard.playAgain.y,
  won: st.won === true,
  handWithinSafeRect: handMinX >= 68 && handMaxX <= 352,
};
await auto.close();

// --- scripted: sticky flop, sticky splat, dirty catch no penalty, direct pull ---
async function scripted(label, url, fn) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watchErrors(page, label);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(650);
  const out = await fn(page);
  await page.close();
  return out;
}
async function drag(page, from, to, holdMs = 420) {
  let [sx, sy] = toScreen(from[0], from[1] + 70);
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.waitForTimeout(holdMs);
  [sx, sy] = toScreen(to[0], to[1] + 70);
  await page.mouse.move(sx, sy, { steps: 16 });
  await page.waitForTimeout(holdMs);
}
results.states.flopDirty = await scripted('flop-dirty', `${base}?sweet=3`, async page => {
  await drag(page, [300, 312], [326, 330], 300); // weak pull, still stuck: flop
  await page.mouse.up();
  await page.waitForTimeout(1500); // cupcake flops to the dock: dirty now
  const flopped = await state(page);
  await shot(page, '20b-r3-sticky-flop-dirty.png');
  await drag(page, [flopped.sweetX, 548], [348, 420], 600); // peel it up and yoink
  await page.mouse.up();
  await page.waitForTimeout(2000);
  return { flopped, after: await state(page) };
});
results.assertions.stickyFlop = results.states.flopDirty.flopped.flopSeen === true &&
  results.states.flopDirty.flopped.sweetsEaten === 2;
results.assertions.dirtyCatchNoPenalty = results.states.flopDirty.after.dirtySeen === true &&
  results.states.flopDirty.after.sweetsEaten === 3 &&
  results.states.flopDirty.after.score >= 150;
results.states.splat = await scripted('splat', `${base}?sweet=3`, async page => {
  await drag(page, [300, 312], [348, 128], 650); // over-stretch
  const mid = await state(page);
  await shot(page, '20-r3-sticky-overstretch.png');
  await page.mouse.up();
  await page.waitForTimeout(1800);
  return { mid, after: await state(page) };
});
results.assertions.stickySplatEaten = results.states.splat.after.splatSeen === true &&
  results.states.splat.after.sweetsEaten === 3;
results.states.directPull = await scripted('direct', `${base}?sweet=7`, async page => {
  await drag(page, [290, 541], [64, 550], 480); // crate pull, no wrap
  const mid = await state(page);
  const draggingHint = mid.hintVisible;
  await page.mouse.up();
  await page.waitForTimeout(1500);
  return { mid, draggingHint, after: await state(page) };
});
results.assertions.directPullInsufficient = results.states.directPull.after.crateMoved < 68 &&
  results.states.directPull.after.sweetGrabbable === false;
results.assertions.hintHiddenWhileDragging = results.states.directPull.draggingHint === false;
results.assertions.zeroConsoleErrors = consoleErrors.length === 0;

results.pass = Object.values(results.assertions).every(Boolean);
fs.writeFileSync(path.join(evidenceDir, 'verify-log-r3.json'), JSON.stringify(results, null, 2));
const txt = [
  `YOINK y20261230-5 r3 verify ${new Date().toISOString()}`,
  `URL: ${base}?auto=1 (390x844) + static scenes + scripted material tests`,
  `PASS: ${results.pass}`,
  ...Object.entries(results.assertions).map(([k, v]) => `  ${v ? 'PASS' : 'FAIL'} ${k}`),
  `eaten order: ${st.eatenKinds.join(' -> ')}`,
  `yanks: ${st.yanks}, score: ${st.score}, bestCombo: ${st.bestCombo}, maxSlowMoUsed: ${st.maxSlowMoUsed}s`,
  `donut2 angle range: ${donutAngleMin.toFixed(2)}..${donutAngleMax.toFixed(2)} rad`,
  `banners seen: ${[...bannersSeen].join(' | ')}`,
  `final state: ${JSON.stringify(st)}`,
  `console errors (${consoleErrors.length}): ${consoleErrors.join(' | ') || 'none'}`,
  `screenshots: ${shots.join(', ')}`,
].join('\n');
fs.writeFileSync(path.join(evidenceDir, 'verify-log-r3.txt'), txt + '\n');
console.log(txt);
await browser.close();
server.close();
process.exit(results.pass ? 0 : 1);
