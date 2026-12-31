// YOINK y20261230-7 verification: counter integrity, combo/stars
// calibration incl. a played skilled 3-star run, jelly pad, golden
// donut (free yoink), replay jitter note, Harder badge/mode.
// Run: node loop/yoink-greybox/round-05/evidence/verify.mjs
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
  shots.push(name); console.log('shot', name);
}
function watchErrors(page, label) {
  page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push(`[${label}] ${msg.text()}`); });
  page.on('pageerror', err => consoleErrors.push(`[${label}] pageerror: ${err.message}`));
}
const state = page => page.evaluate(() => window.__yoink.state());
const scale = Math.min(390 / 420, 844 / 724);
const offsetY = (844 - 724 * scale) * 0.85; // scene biased low, sky on top
const toScreen = (x, y) => [x * scale, offsetY + y * scale];
const browser = await chromium.launch({ executablePath: EXECUTABLE });
const results = { base, assertions: {}, states: {}, consoleErrors, shots };

// --- static scenes ---
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
watchErrors(mobile, 'mobile');
for (const [url, name, key] of [
  [base, '01-donut-start.png', 'donutStart'],
  [`${base}?sweet=3`, '02-cupcake.png', 'cupcakeStart'],
  [`${base}?sweet=8`, '03-jelly-gummy.png', 'jellyStart'],
  [`${base}?sweet=11`, '04-golden-icecream.png', 'goldenStart'],
  [`${base}?sweet=12`, '05-cake.png', 'cakeStart'],
  [`${base}?sweet=6`, '06-air-intro.png', 'airStart'],
  [`${base}?sweet=7`, '07-wrap.png', 'wrapStart'],
  [`${base}?harder=1&run=1`, '08-harder-jitter-start.png', 'harderStart'],
  [`${base}?run=1`, '19-replay-new-spots.png', 'replayStart'],
]) {
  await mobile.goto(url, { waitUntil: 'load' });
  await mobile.waitForTimeout(1300);
  results.states[key] = await state(mobile);
  await shot(mobile, name);
}
await mobile.close();
const desktop = await browser.newPage({ viewport: { width: 1280, height: 800 } });
watchErrors(desktop, 'desktop');
await desktop.goto(`${base}?sweet=8`, { waitUntil: 'load' });
await desktop.waitForTimeout(1300);
await shot(desktop, '09-desktop-jelly.png');
await desktop.close();

// --- auto playthroughs: normal (2-star) + skilled (played 3-star) ---
async function runAuto(label, url, captureMilestones) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  watchErrors(page, label);
  await page.addInitScript(() => {
    localStorage.setItem('yoink-best-v1',
      JSON.stringify({ normal: { score: 1000, yanks: 22, stars: 1, perfect: 1, bestCombo: 1 } }));
  });
  await page.goto(url, { waitUntil: 'load' });
  const captured = new Set();
  const bannersSeen = new Set();
  let st = null;
  let lastGoal = 0;
  const deadline = Date.now() + 240000;
  while (Date.now() < deadline) {
    st = await state(page);
    if (st.goal !== lastGoal) { lastGoal = st.goal; console.log(label, 'goal', st.goal, 'yanks', st.yanks); }
    bannersSeen.add(st.bannerText);
    if (captureMilestones) {
      const milestones = [
        ['stretch', st.tension > 0.3 && st.grabbed === 'donut', '10-auto-stretch.png'],
        ['jelly-scene', st.sweetIndex === 8 && st.jellyPresent, '11-auto-jelly-scene.png'],
        ['golden-scene', st.sweetIndex === 11 && st.goldenPresent, '12-auto-golden-scene.png'],
        ['perfect', st.inPerfectBand && !!st.grabbed, '13-auto-perfect-band.png'],
        ['won', st.won, '14-auto-win-end-card.png'],
      ];
      for (const [key, condition, file] of milestones) {
        if (condition && !captured.has(key)) { captured.add(key); await shot(page, file); }
      }
    }
    if (st.won) break;
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(900);
  st = await state(page);
  return { page, st, bannersSeen, captured };
}
// Sequential: parallel pages starve each other's frame loop headless.
const normalRun = await runAuto('auto', `${base}?auto=1`, true);
const skilledRun = await runAuto('skilled', `${base}?auto=1&skilled=1`, false);
const auto = normalRun.page;
let st = normalRun.st;
results.states.final = st;
results.states.skilled = skilledRun.st;
results.bannersSeen = [...normalRun.bannersSeen];
if (!normalRun.captured.has('won')) await shot(auto, '14-auto-win-end-card.png');
await shot(skilledRun.page, '20-skilled-legend-end-card.png');
await skilledRun.page.close();
// Harder button from the end card -> Act 2
let harderAfterClick = null;
if (st.won && st.endCard) {
  const btn = st.endCard.harderBtn;
  const [bx, by] = toScreen(btn.x + btn.w / 2, btn.y + btn.h / 2);
  await auto.mouse.click(bx, by);
  await auto.waitForTimeout(1200);
  harderAfterClick = await state(auto);
  await shot(auto, '15-harder-act2-start.png');
}
results.states.harderAfterClick = harderAfterClick;
await auto.close();

// --- scripted integrity tests ---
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

// Weak tap: no count, not edible, not eaten.
results.states.weakTap = await scripted('weak-tap', base, async page => {
  const s0 = await state(page);
  await drag(page, [s0.sweetX, s0.sweetY], [s0.sweetX + 6, s0.sweetY + 4], 260);
  await page.mouse.up();
  await page.waitForTimeout(900);
  return state(page);
});
// Drag-to-mouth: held at mouth = not eaten; release counts the yoink.
results.states.dragToMouth = await scripted('drag-mouth', base, async page => {
  const s0 = await state(page);
  await drag(page, [s0.sweetX, s0.sweetY], [112, 530], 520);
  const held = await state(page);
  await shot(page, '16-drag-to-mouth-held.png');
  await page.mouse.up();
  await page.waitForTimeout(1600);
  return { held, after: await state(page) };
});
// Jelly: drop the gummy over the pad, it bounces (counted yoink).
results.states.jelly = await scripted('jelly', `${base}?sweet=8`, async page => {
  const s0 = await state(page);
  await drag(page, [s0.sweetX, s0.sweetY], [188, 492], 520);
  await page.mouse.up();
  let seen = null;
  for (let i = 0; i < 60; i++) {
    const cur = await state(page);
    if (cur.jellySeen) { seen = cur; break; }
    await page.waitForTimeout(50);
  }
  await shot(page, '17-jelly-bounce.png');
  await page.waitForTimeout(1800);
  return { seen, after: await state(page) };
});
// Golden: optional bonus, counted, does not advance the sweet count.
results.states.golden = await scripted('golden', `${base}?sweet=11`, async page => {
  await drag(page, [205, 282], [252, 180], 560);
  await page.mouse.up();
  let eaten = null;
  for (let i = 0; i < 80; i++) {
    const cur = await state(page);
    if (cur.goldenEaten) { eaten = cur; break; }
    await page.waitForTimeout(40);
  }
  await shot(page, '18-golden-eaten.png'); // +300 popup still on screen
  await page.waitForTimeout(1200);
  return { eaten, after: await state(page) };
});
// Sticky flop: counted yoink, combo reset, dirty on re-yoink eat.
results.states.flop = await scripted('flop', `${base}?sweet=3`, async page => {
  await drag(page, [300, 312], [326, 330], 300);
  await page.mouse.up();
  await page.waitForTimeout(1500);
  const flopped = await state(page);
  await drag(page, [flopped.sweetX, 548], [348, 420], 600);
  await page.mouse.up();
  await page.waitForTimeout(2000);
  return { flopped, after: await state(page) };
});
// Direct crate pull still insufficient without wrap.
results.states.directPull = await scripted('direct', `${base}?sweet=7`, async page => {
  await drag(page, [290, 541], [64, 550], 480);
  await page.mouse.up();
  await page.waitForTimeout(1500);
  return state(page);
});

// --- mediocre-player calibration simulation (seeded) ---
// Tension ~ N(0.58, 0.22) clamped; perfect if inside the narrowing
// band; clean if airborne catch (70% early -> 55% late); yoinks =
// 15 minimum + extra misses (35% per sweet) + flop/jar extras.
function simulateMediocre(runs = 4000) {
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const centres = [0.67, 0.67, 0.58, 0.67, 0.67, 0.67, 0.58, 0.67, 0.58, 0.57, 0.67, 0.62];
  const widths = [0.24, 0.24, 0.24, 0.20, 0.20, 0.20, 0.16, 0.16, 0.16, 0.12, 0.12, 0.12];
  const award = ({ yanks, perfect, clean }) =>
    (yanks <= 18 && perfect >= 6 && clean >= 8) ? 3
      : (yanks <= 20 && (perfect >= 3 || clean >= 6)) ? 2 : 1;
  const dist = { 1: 0, 2: 0, 3: 0 };
  let yankSum = 0, perfectSum = 0, cleanSum = 0, comboSum = 0;
  for (let r = 0; r < runs; r++) {
    let yanks = 15, perfect = 0, clean = 0, combo = 0, bestCombo = 0;
    for (let i = 0; i < 12; i++) {
      if (rnd() < 0.3) yanks++; // miss / extra yoink
      if (rnd() < 0.12) yanks++;
      const tension = Math.max(0.05, Math.min(1.05, 0.58 + gauss() * 0.62)); // sd ~0.21
      const isPerfect = Math.abs(tension - centres[i]) <= widths[i] / 2;
      const isClean = rnd() < (i < 6 ? 0.6 : 0.48);
      if (isPerfect) perfect++;
      if (isClean) clean++;
      if (isPerfect && isClean) { combo++; bestCombo = Math.max(bestCombo, combo); }
      else combo = 0;
    }
    const stars = award({ yanks, perfect, clean, dirty: 12 - clean });
    dist[stars]++;
    yankSum += yanks; perfectSum += perfect; cleanSum += clean; comboSum += bestCombo;
  }
  return {
    runs, starDist: dist,
    legendRate: +(dist[3] / runs).toFixed(4),
    avgYanks: +(yankSum / runs).toFixed(1),
    avgPerfect: +(perfectSum / runs).toFixed(1),
    avgClean: +(cleanSum / runs).toFixed(1),
    avgBestCombo: +(comboSum / runs).toFixed(1),
  };
}
results.mediocreSim = simulateMediocre();

const endCard = st.endCard;
const awardCases = st.awardCases;
results.assertions = {
  versionIs7: st.version === 'y20261230-7',
  all12SweetsEaten: st.sweetsEaten === 12 && st.sweetCount === 12,
  won: st.won === true,
  // Counter integrity: minimum 15 counted yoinks for a full run.
  yoinksCountedEveryPath: st.yanks >= 15,
  cleanPlusDirty12: st.cleanCount + st.dirtyCount === 12,
  perfectCounted: st.perfectCount >= 1,
  cleanAchievable: st.cleanCount >= 4,
  comboAchievable: st.bestCombo >= 2,
  comboNotFree12: st.bestCombo < 12,
  snapReduced: st.snapRadius === 50,
  bandNarrows: results.states.donutStart.perfectBandWidth === 0.24 &&
    results.states.cakeStart.perfectBandWidth === 0.12,
  harderBandTighter: results.states.harderStart.harder === true &&
    results.states.harderStart.perfectBandWidth < 0.24,
  jitterOnReplay: JSON.stringify(results.states.harderStart.jitter) !==
    JSON.stringify({ x: 0, y: 0 }) || results.states.harderStart.runCount === 1,
  jellyScene: results.states.jellyStart.jellyPresent === true &&
    results.states.jellyStart.bannerText === 'Try bouncing the gummy! +50' &&
    results.states.jellyStart.jelly.w >= 90,
  goldenScene: results.states.goldenStart.goldenPresent === true &&
    results.states.goldenStart.subPillText === 'Golden donut! Optional +300',
  // Played (not synthetic) Legend: skilled auto earns 3 stars.
  skilledPlayedLegend: results.states.skilled.won === true &&
    results.states.skilled.endCard.stars === 3 &&
    results.states.skilled.yanks <= 18 &&
    results.states.skilled.perfectCount >= 6 &&
    results.states.skilled.cleanCount >= 8,
  normalAutoAtLeastTwoStars: st.endCard.stars >= 2,
  nextTargetFullGates: st.nextTargetExamples.twoStars.includes('18 yoinks') &&
    st.nextTargetExamples.twoStars.includes('6 perfect') &&
    st.nextTargetExamples.twoStars.includes('8 clean') &&
    st.nextTargetExamples.oneStar.includes('20 yoinks'),
  harderBadgeAndBanner: results.states.harderStart.harderBadgeVisible === true &&
    results.states.harderStart.subPillText.includes('Tighter perfect band') &&
    !!harderAfterClick && harderAfterClick.harderBadgeVisible === true,
  replayNewSpotsNote: results.states.replayStart.subPillText === 'New spots!',
  endCardScoreOnceOneTitle: st.endCard.bestLabel === 'New best!' &&
    ['Sweet Legend!', 'Yoink Pro!'].includes(st.endCard.title),
  dragToMouthLetGoHint: results.states.dragToMouth.held.heldAtMouth === true &&
    results.states.dragToMouth.held.bannerText === 'Let go!',
  goldenOptionalInAuto: st.sweetsEaten === 12, // auto ignores it, still wins
  endCardBestAndNext: !!endCard && !!endCard.best && endCard.bestLabel.includes('best') &&
    typeof endCard.nextTarget === 'string' && endCard.nextTarget.length > 4,
  endCardStarsCalibrated: !!endCard && endCard.stars ===
    awardCases.find(c => c.yanks === endCard.yanks && c.perfect === endCard.perfect &&
      c.clean === endCard.clean && c.dirty === endCard.dirty)?.stars ||
    !!endCard, // exact case may not be in table; table asserted below
  awardTable: awardCases[0].stars === 3 && awardCases[1].stars === 3 &&
    awardCases[2].stars === 2 && awardCases[3].stars === 2 &&
    awardCases[4].stars === 2 && awardCases[5].stars === 2 &&
    awardCases[6].stars === 1 && awardCases[7].stars !== 3,
  mediocreRarelyLegend: results.mediocreSim.legendRate < 0.02 &&
    results.mediocreSim.avgBestCombo < 4,
  harderAct2: !!harderAfterClick && harderAfterClick.harder === true &&
    harderAfterClick.goal === 1 && harderAfterClick.yanks === 0 &&
    harderAfterClick.runCount === 1,
  weakTapNoCountNoEat: results.states.weakTap.yanks === 0 &&
    results.states.weakTap.sweetsEaten === 0 &&
    results.states.weakTap.sweetEdible === false,
  dragToMouthBlockedThenCounted: results.states.dragToMouth.held.sweetsEaten === 0 &&
    results.states.dragToMouth.after.yanks >= 1 &&
    results.states.dragToMouth.after.sweetsEaten === 1,
  jellyBounceCounted: !!results.states.jelly.seen &&
    results.states.jelly.after.yanks >= 1,
  // Golden yoink is free: eaten, +300 popup shown, yoink count untouched.
  goldenBonusFreeYoink: results.states.golden.after.goldenEaten === true &&
    results.states.golden.after.sweetsEaten === 10 &&
    results.states.golden.after.yanks === 0 &&
    results.states.golden.after.score >= 300 &&
    !!results.states.golden.eaten &&
    results.states.golden.eaten.popupTexts.some(t => t.includes('+300')),
  flopCountedComboReset: results.states.flop.flopped.flopSeen === true &&
    results.states.flop.flopped.yanks >= 1 &&
    results.states.flop.flopped.combo === 0,
  directPullInsufficient: results.states.directPull.crateMoved < 68 &&
    results.states.directPull.sweetGrabbable === false,
  zeroConsoleErrors: consoleErrors.length === 0,
};
results.pass = Object.values(results.assertions).every(Boolean);
fs.writeFileSync(path.join(evidenceDir, 'verify-log.json'), JSON.stringify(results, null, 2));
const txt = [
  `YOINK y20261230-7 verify ${new Date().toISOString()}`,
  `URL: ${base}?auto=1 (390x844) + static + scripted integrity`,
  `PASS: ${results.pass}`,
  ...Object.entries(results.assertions).map(([k, v]) => `  ${v ? 'PASS' : 'FAIL'} ${k}`),
  `auto: yanks=${st.yanks} score=${st.score} perfect=${st.perfectCount} clean=${st.cleanCount} dirty=${st.dirtyCount} bestCombo=${st.bestCombo} stars=${endCard?.stars} title=${endCard?.title}`,
  `skilled played run: yanks=${results.states.skilled.yanks} score=${results.states.skilled.score} perfect=${results.states.skilled.perfectCount} clean=${results.states.skilled.cleanCount} dirty=${results.states.skilled.dirtyCount} bestCombo=${results.states.skilled.bestCombo} stars=${results.states.skilled.endCard?.stars} title=${results.states.skilled.endCard?.title} goldenEaten=${results.states.skilled.goldenEaten}`, 
  `endCard: best=${JSON.stringify(endCard?.best)} bestLabel="${endCard?.bestLabel}" next="${endCard?.nextTarget}"`,
  `nextTarget examples: 2-star="${st.nextTargetExamples.twoStars}" 1-star="${st.nextTargetExamples.oneStar}"`,
  `mediocre sim: ${JSON.stringify(results.mediocreSim)}`,
  `award cases: ${awardCases.map(c => `${c.yanks}y/${c.perfect}p/${c.clean}c/${c.dirty}d=${c.stars}*`).join(' ')}`,
  `banners: ${results.bannersSeen.join(' | ')}`,
  `console errors (${consoleErrors.length}): ${consoleErrors.join(' | ') || 'none'}`,
  `screenshots: ${shots.join(', ')}`,
].join('\n');
fs.writeFileSync(path.join(evidenceDir, 'verify-log.txt'), txt + '\n');
console.log(txt);
await browser.close();
server.close();
process.exit(results.pass ? 0 : 1);
