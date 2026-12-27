// Bump the build tag everywhere it lives (PR-106), one command
// instead of a manual multi-file edit. Dry-run by default.
//
//   node scripts/bump-build.mjs b20261228-1          dry run
//   node scripts/bump-build.mjs b20261228-1 --write  apply
//
// Then: node build.mjs, gates, commit, push, live hash (coordinator).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const TAG_FILES = [
  "src/index.html", "src/pwa/retention.ts", "src/sw.ts",
  "src/save/sharePostcard.ts",
];
const TAG_PATTERN = /b\d{8}-\d+/g;

export function planBump(root, nextTag) {
  if (!/^b\d{8}-\d+$/.test(nextTag)) {
    throw new Error(`tag must look like bYYYYMMDD-N, got ${nextTag}`);
  }
  const plan = [];
  const current = new Set();
  for (const file of TAG_FILES) {
    const text = readFileSync(join(root, file), "utf8");
    const code = text.split("\n")
      .filter((line) => !line.trim().startsWith("//")).join("\n");
    const tags = [...code.matchAll(TAG_PATTERN)].map((m) => m[0]);
    tags.forEach((tag) => current.add(tag));
    plan.push({ file, occurrences: tags.length });
  }
  if (current.size !== 1) {
    throw new Error(`current tags inconsistent: ${[...current].join(", ")}`);
  }
  const [from] = current;
  if (from === nextTag) throw new Error(`already at ${nextTag}`);
  return { from, to: nextTag, plan };
}

export function applyBump(root, nextTag) {
  const { from, plan } = planBump(root, nextTag);
  for (const { file } of plan) {
    const path = join(root, file);
    const text = readFileSync(path, "utf8");
    // Only the live tag; historical build mentions in comments stay.
    writeFileSync(path, text.split(from).join(nextTag));
  }
  return { from, to: nextTag, plan };
}

const isMain = process.argv[1]
  && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const nextTag = process.argv[2];
  if (!nextTag) {
    console.error("usage: node scripts/bump-build.mjs bYYYYMMDD-N [--write]");
    process.exit(2);
  }
  try {
    const write = process.argv.includes("--write");
    const { from, plan } = write
      ? applyBump(root, nextTag) : planBump(root, nextTag);
    for (const { file, occurrences } of plan) {
      console.log(`${file}: ${occurrences} tag occurrence(s)`);
    }
    console.log(`${write ? "bumped" : "dry run"}: ${from} -> ${nextTag}`
      + (write ? "; now node build.mjs + gates" : "; add --write to apply"));
  } catch (error) {
    console.error("bump-build: " + error.message);
    process.exit(1);
  }
}
