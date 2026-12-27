#!/usr/bin/env node
// Bloom build: src/ TypeScript + template + styles -> index.html + sw.js.
// Output stays a single self-contained page (inline CSS/JS) so the
// service-worker precache, offline play and save format are unchanged.
// Usage: node build.mjs [--check]   (requires bun on PATH for TS bundling)
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const check = process.argv.includes("--check");
const tmp = mkdtempSync(join(tmpdir(), "bloom-build-"));

function bundle(entry, outfile) {
  execFileSync(
    "bun",
    ["build", join(root, "src", entry), "--target", "browser",
     "--format", "iife", "--minify", "--outfile", outfile],
    { stdio: "inherit" },
  );
  return readFileSync(outfile, "utf8");
}

const mainJs = bundle("main.ts", join(tmp, "main.js"));
const swJs = bundle("sw.ts", join(tmp, "sw.js"));
const styles = readFileSync(join(root, "src/styles.css"), "utf8");
const template = readFileSync(join(root, "src/index.template.html"), "utf8");

if (!template.includes("/*__BLOOM_STYLES__*/") ||
    !template.includes("/*__BLOOM_MAIN_JS__*/")) {
  throw new Error("template placeholders missing");
}
// A literal </script> inside bundled JS would break the inline page.
if (mainJs.includes("</script")) throw new Error("bundled JS contains </script");

const indexHtml = template
  .replace("/*__BLOOM_STYLES__*/", () => styles)
  .replace("/*__BLOOM_MAIN_JS__*/", () => mainJs.trimEnd());

for (const [name, content] of [["index.html", indexHtml], ["sw.js", swJs]]) {
  const path = join(root, name);
  if (check) {
    const current = readFileSync(path, "utf8");
    if (current !== content) {
      console.error(`${name} is stale; run: node build.mjs`);
      process.exitCode = 1;
    } else {
      console.log(`${name} up to date (${content.length} bytes)`);
    }
  } else {
    writeFileSync(path, content);
    console.log(`wrote ${name} (${content.length} bytes)`);
  }
}
