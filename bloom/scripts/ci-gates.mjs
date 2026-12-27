// Bloom CI gates, runnable locally and from CI (PR-100..106).
// One command, every gate named, exit 1 on any failure. This is the
// documented gate list; .github/workflows/bloom.yml (repo root,
// coordinator-owned) should call `npm run ci` so local == CI.
//
//   node scripts/ci-gates.mjs              all gates
//   node scripts/ci-gates.mjs --list       list gates
//   node scripts/ci-gates.mjs --only unit,arch
//   node scripts/ci-gates.mjs --skip e2e,components,platform
//
// Gates: arch (source audits), typecheck, build-check, unit, e2e,
// components, platform (save/platform e2e), visual-diff.
// Deploy itself (build bump, commit, push, live hash) stays a
// human/coordinator step per PR-106; this script never deploys.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const only = valueOf("--only");
const skip = valueOf("--skip");

function valueOf(flag) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1]
    ? new Set(args[i + 1].split(",").map((s) => s.trim()))
    : null;
}

function run(command, commandArgs) {
  execFileSync(command, commandArgs, { cwd: root, stdio: "inherit" });
}

function sourceFiles(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory()
      ? sourceFiles(path)
      : path.endsWith(".ts") ? [path] : [];
  });
}

function read(path) {
  return readFileSync(join(root, path), "utf8");
}

// Source audits that encode standing rules as fail gates.
function archGate() {
  const failures = [];
  const legacyShims = [];
  const files = sourceFiles("src");
  for (const file of files) {
    const text = read(file);
    if (text.includes("@ts-nocheck")) failures.push(`${file}: @ts-nocheck`);
    // __raw shims are banned in cleaned areas; legacy modules are
    // counted and reported until their batch cleans them.
    const cleaned = file.startsWith("src/save/")
      || file.startsWith("src/analytics/") || file.startsWith("src/pwa/")
      || file.startsWith("src/assets/")
      || file === "src/app/hashLinks.ts" || file === "src/app/pixiBoot.ts";
    if (/__raw\b/.test(text) && cleaned) {
      failures.push(`${file}: __raw any shim`);
    } else if (/__raw\b/.test(text)) {
      legacyShims.push(file);
    }
    if (file.startsWith("src/save/")
      && file !== "src/save/repository.ts"
      && /\blocalStorage\b/.test(text)) {
      failures.push(`${file}: localStorage outside repository`);
    }
    if (/\blocation\.reload\(\)/.test(text)
      && file.startsWith("src/pwa/")) {
      failures.push(`${file}: SW update must not force reload`);
    }
    if (/skipWaiting/.test(text) && file === "src/sw.ts"
      && !/no skipWaiting/.test(text)) {
      failures.push("src/sw.ts: skipWaiting breaks next-load update");
    }
  }
  // GA4 stays dark until OD-2: empty id in both homes.
  if (!/GA_MEASUREMENT_ID\s*=\s*''/.test(read("src/index.html"))) {
    failures.push("src/index.html: GA_MEASUREMENT_ID must stay empty");
  }
  if (!/GA_MEASUREMENT_ID = ""/.test(read("src/analytics/safety.ts"))) {
    failures.push("src/analytics/safety.ts: GA id must stay empty");
  }
  // Build tag consistency everywhere it lives (PR-106).
  const tags = new Set();
  for (const file of [
    "src/index.html", "src/pwa/retention.ts", "src/sw.ts",
    "src/save/sharePostcard.ts",
  ]) {
    const code = read(file).split("\n")
      .filter((line) => !line.trim().startsWith("//")).join("\n");
    for (const match of code.matchAll(/b\d{8}-\d+/g)) {
      tags.add(match[0]);
    }
  }
  if (tags.size !== 1) {
    failures.push(`build tag mismatch: ${[...tags].join(", ")}`);
  }
  if (failures.length) {
    throw new Error("arch gate:\n  " + failures.join("\n  "));
  }
  console.log("arch: audits clean, GA dark, build tag consistent"
    + (legacyShims.length
      ? ` (${legacyShims.length} legacy __raw modules remain)` : ""));
}

const GATES = [
  ["arch", "source audits (ts-nocheck, shims, storage, SW, GA, tag)",
    archGate],
  ["typecheck", "tsc strict, app + service worker",
    () => run("npm", ["run", "typecheck"])],
  ["build-check", "generated/deploy output freshness",
    () => run("node", ["build.mjs", "--check"])],
  ["unit", "bun unit tests (pure logic)",
    () => run("npm", ["run", "test:unit"])],
  ["e2e", "per-module Playwright matrix (built output)",
    () => run("npm", ["run", "test:e2e"])],
  ["components", "component gallery visual matrix",
    () => run("npm", ["run", "test:components"])],
  ["platform", "save/platform e2e (backup preview, recovery, GA)",
    () => run("node", ["tests/platform.e2e.cjs"])],
  ["visual-diff", "screenshot baseline diff (PR-103)",
    () => run("node", ["tests/visual-diff.mjs", "--allow-missing"])],
];

if (args.includes("--list")) {
  for (const [name, label] of GATES) console.log(`${name}: ${label}`);
  process.exit(0);
}

const selected = GATES.filter(([name]) =>
  (!only || only.has(name)) && !(skip && skip.has(name)));
const results = [];
for (const [name, label, gate] of selected) {
  console.log(`\n=== gate ${name}: ${label}`);
  try {
    gate();
    results.push([name, true]);
    console.log(`PASS gate ${name}`);
  } catch (error) {
    results.push([name, false]);
    console.error(`FAIL gate ${name}: ${error.message}`);
  }
}
const failed = results.filter(([, pass]) => !pass);
console.log(`\n${results.length - failed.length}/${results.length} gates PASS`
  + (failed.length ? ` — FAILED: ${failed.map(([n]) => n).join(", ")}` : ""));
process.exit(failed.length ? 1 : 0);
