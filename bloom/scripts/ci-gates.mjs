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
// Gates: arch (source audits), typecheck, build-check, discovery, unit, e2e,
// components, platform (save/platform e2e), visual-diff.
// Deploy itself (build bump, commit, push, live hash) stays a
// human/coordinator step per PR-106; this script never deploys.
import { execFileSync } from "node:child_process";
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

// Source audits live in scripts/arch-audit.mjs (ratchets + bans).
function archGate() {
  run("node", ["scripts/arch-audit.mjs"]);
}

const GATES = [
  ["arch", "source audits (ts-nocheck, shims, storage, SW, GA, tag)",
    archGate],
  ["typecheck", "tsc strict, app + service worker",
    () => run("npm", ["run", "typecheck"])],
  ["build-check", "generated/deploy output freshness (PR-101)",
    () => { run("node", ["build.mjs", "--check"]);
      run("node", ["scripts/deploy-check.mjs"]); }],
  ["discovery", "per-level discovery audit (PR-164)",
    () => run("bun", ["scripts/discovery-audit.ts", "--check"])],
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
