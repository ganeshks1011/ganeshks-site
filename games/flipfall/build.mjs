#!/usr/bin/env node
// Flipfall production build: Vite + TypeScript + PixiJS v8,
// same shape as Bloom's build.mjs.
//
//   src/index.html + src/main.ts -> vite build -> dist/
//     -> copied to deploy root: index.html + bundle/
//        (GitHub Pages serves games/flipfall/ directly)
//
// The old root URL ../../flipfall.html is a hand-written redirect
// stub to games/flipfall/ (query + hash preserved); --check
// verifies it still points here.
//
// Usage: node build.mjs [--check]
// --check rebuilds into dist/ and fails if the committed deploy
// output (index.html + bundle/) is stale vs src/.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const check = process.argv.includes("--check");

function hashFile(path) {
  return createHash("md5").update(readFileSync(path)).digest("hex");
}

function bundleHashes(dir) {
  if (!existsSync(dir)) return {};
  const hashes = {};
  for (const name of readdirSync(dir).sort()) {
    hashes[name] = hashFile(join(dir, name));
  }
  return hashes;
}

function buildTagFromSource() {
  const tuning = readFileSync(join(root, "src/config/tuning.ts"), "utf8");
  const match = tuning.match(/BUILD_TAG = "([^"]+)"/);
  if (!match) throw new Error("BUILD_TAG not found in src/config/tuning.ts");
  return match[1];
}

function verifyShells(buildTag) {
  const problems = [];
  const indexHtml = readFileSync(join(root, "index.html"), "utf8");
  if (!indexHtml.includes(`content="${buildTag}"`)) {
    problems.push(`index.html meta build tag != ${buildTag}`);
  }
  if (!indexHtml.includes(buildTag)) problems.push("index.html missing build tag");
  for (const ref of indexHtml.matchAll(/(?:src|href)="(\.\/bundle\/[^"]+)"/g)) {
    if (!existsSync(join(root, ref[1]))) {
      problems.push(`index.html references missing ${ref[1]}`);
    }
  }
  const stubPath = join(root, "../../flipfall.html");
  const stub = existsSync(stubPath) ? readFileSync(stubPath, "utf8") : "";
  if (!stub.includes("games/flipfall/")) {
    problems.push("../../flipfall.html redirect stub does not point at games/flipfall/");
  }
  if (!stub.includes("location.search") || !stub.includes("location.hash")) {
    problems.push("../../flipfall.html stub does not preserve query + hash");
  }
  return problems;
}

execFileSync(join(root, "node_modules/.bin/vite"), ["build"], {
  cwd: root,
  stdio: "inherit",
});

const buildTag = buildTagFromSource();
const distIndex = readFileSync(join(root, "dist/index.html"), "utf8");
const distBundle = bundleHashes(join(root, "dist/bundle"));

if (check) {
  const deployedIndex = existsSync(join(root, "index.html"))
    ? readFileSync(join(root, "index.html"), "utf8")
    : "";
  const deployedBundle = bundleHashes(join(root, "bundle"));
  const inSync =
    deployedIndex === distIndex &&
    JSON.stringify(deployedBundle) === JSON.stringify(distBundle);
  const problems = inSync ? verifyShells(buildTag) : ["deploy output stale"];
  if (problems.length > 0) {
    console.error(`build check FAILED: ${problems.join("; ")}; run: node build.mjs`);
    process.exit(1);
  }
  console.log(`build output up to date (${buildTag})`);
  process.exit(0);
}

rmSync(join(root, "bundle"), { recursive: true, force: true });
cpSync(join(root, "dist/bundle"), join(root, "bundle"), { recursive: true });
writeFileSync(join(root, "index.html"), distIndex);

const problems = verifyShells(buildTag);
if (problems.length > 0) {
  console.error(`build FAILED verification: ${problems.join("; ")}`);
  process.exit(1);
}
console.log(`Flipfall build complete (${buildTag}): index.html + bundle/`);
