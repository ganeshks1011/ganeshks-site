// Visual baseline diff harness (PR-103): compares the component
// gallery screenshots in tests/visual/ against committed baselines
// in tests/visual-baseline/, pixel-diffed with a threshold.
//
//   node tests/visual-diff.mjs            compare (fail on drift)
//   node tests/visual-diff.mjs --update   accept current as baseline
//   node tests/visual-diff.mjs --allow-missing
//        pass with a warning while baselines are unapproved
//   node tests/visual-diff.mjs --strict
//        seeded-baseline gate: every current screenshot needs a
//        baseline and vice versa (use once baselines are approved)
//
// Baselines are a human decision: run test:components, eyeball
// tests/visual/, then --update and commit the baseline PNGs.
// Threshold: 0.1% changed pixels per image (PR-103 target).
import {
  copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const currentDir = join(root, "tests/visual");
const baselineDir = join(root, "tests/visual-baseline");
const diffDir = join(root, "tests/visual-diff");
const THRESHOLD_RATIO = 0.001;
const update = process.argv.includes("--update");
const allowMissing = process.argv.includes("--allow-missing")
  && !process.argv.includes("--strict");

function pngs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((name) => name.endsWith(".png")).sort();
}

async function loadDiffTools() {
  try {
    const [{ PNG }, pixelmatch] = await Promise.all([
      import("pngjs"), import("pixelmatch"),
    ]);
    return { PNG, pixelmatch: pixelmatch.default };
  } catch {
    return null; // byte-compare fallback below
  }
}

const current = pngs(currentDir);
if (!current.length) {
  console.error("visual-diff: no screenshots in tests/visual/ "
    + "(run npm run test:components first)");
  process.exit(allowMissing ? 0 : 1);
}

if (update) {
  mkdirSync(baselineDir, { recursive: true });
  for (const name of current) {
    copyFileSync(join(currentDir, name), join(baselineDir, name));
  }
  console.log(`visual-diff: baseline updated (${current.length} images)`);
  process.exit(0);
}

const baseline = pngs(baselineDir);
if (!baseline.length) {
  const message = "visual-diff: no committed baselines in "
    + "tests/visual-baseline/ (review tests/visual/, then "
    + "node tests/visual-diff.mjs --update)";
  if (allowMissing) {
    console.log(message + " — allowed, gate is advisory until seeded");
    process.exit(0);
  }
  console.error(message);
  process.exit(1);
}

const tools = await loadDiffTools();
let failures = 0;
for (const name of baseline) {
  const currentPath = join(currentDir, name);
  if (!existsSync(currentPath)) {
    console.log(`FAIL ${name}: missing from tests/visual/`);
    failures++;
    continue;
  }
  const baseBytes = readFileSync(join(baselineDir, name));
  const curBytes = readFileSync(currentPath);
  if (baseBytes.equals(curBytes)) {
    console.log(`PASS ${name}: identical`);
    continue;
  }
  if (!tools) {
    console.log(`FAIL ${name}: bytes differ (pngjs/pixelmatch absent)`);
    failures++;
    continue;
  }
  const base = tools.PNG.sync.read(baseBytes);
  const cur = tools.PNG.sync.read(curBytes);
  if (base.width !== cur.width || base.height !== cur.height) {
    console.log(`FAIL ${name}: size ${cur.width}x${cur.height} `
      + `!= baseline ${base.width}x${base.height}`);
    failures++;
    continue;
  }
  const diff = new tools.PNG({ width: base.width, height: base.height });
  const changed = tools.pixelmatch(
    base.data, cur.data, diff.data, base.width, base.height,
    { threshold: 0.1 },
  );
  const ratio = changed / (base.width * base.height);
  if (ratio <= THRESHOLD_RATIO) {
    console.log(`PASS ${name}: ${(ratio * 100).toFixed(3)}% pixels changed`);
  } else {
    mkdirSync(diffDir, { recursive: true });
    writeFileSync(join(diffDir, name), tools.PNG.sync.write(diff));
    console.log(`FAIL ${name}: ${(ratio * 100).toFixed(3)}% pixels changed `
      + `(> ${THRESHOLD_RATIO * 100}%), diff in tests/visual-diff/`);
    failures++;
  }
}
for (const name of current) {
  if (!baseline.includes(name)) {
    console.log(`FAIL ${name}: no baseline (new screenshot)`);
    failures++;
  }
}
console.log(failures
  ? `visual-diff: ${failures} failure(s) `
    + `(${baseline.length} baselines, ${current.length} current)`
  : `visual-diff: ${baseline.length} images within threshold`);
process.exit(failures ? 1 : 0);
