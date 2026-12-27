#!/usr/bin/env node
// Build: Vite (src/ TS) -> dist/, then publish into chapter3/ itself so
// GitHub Pages serves it at /friends-vs-monsters/chapter3/ (bloom precedent:
// source in src/, built index.html committed). Version guard: built
// index.html carries ?v=N on its bundle; a stale cached page bounces once.
import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const BUILD_VERSION = 1;
const root = dirname(fileURLToPath(import.meta.url));

execFileSync("npx", ["vite", "build"], { cwd: root, stdio: "inherit" });

const distIndex = readFileSync(join(root, "dist/index.html"), "utf8");
const guard = `<script>(function(){var v=${BUILD_VERSION};var q=new URLSearchParams(location.search);if(q.get("v")!==String(v)&&!sessionStorage.getItem("fvm-next-v"+v)){sessionStorage.setItem("fvm-next-v"+v,"1");q.set("v",String(v));location.replace(location.pathname+"?"+q.toString()+location.hash);}})();</script>`;
const published = distIndex.replace("</head>", guard + "</head>");
writeFileSync(join(root, "index.html"), published);

for (const dir of ["assets"]) {
  const target = join(root, dir);
  if (existsSync(target)) rmSync(target, { recursive: true });
  cpSync(join(root, "dist", dir), target, { recursive: true });
}
console.log(`published chapter3 build v${BUILD_VERSION}`);
