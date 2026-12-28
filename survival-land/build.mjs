#!/usr/bin/env node
// Build: Vite (src/ TS) -> dist/, then publish into chapter3/ itself so
// GitHub Pages serves it at /friends-vs-monsters/chapter3/ (bloom precedent:
// source in src/, built index.html committed). Version guard: built
// index.html carries ?v=N on its bundle; a stale cached page bounces once.
// PWA (Bujji Dec 27): manifest + generated service worker precaching the
// app shell, models and HDRI under a versioned cache matching ?v=N, so
// the installed app plays offline after first load.
import { execFileSync } from "node:child_process";
import { cpSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const BUILD_VERSION = 3;
const root = dirname(fileURLToPath(import.meta.url));

execFileSync("npx", ["vite", "build"], { cwd: root, stdio: "inherit" });

const distIndex = readFileSync(join(root, "dist/index.html"), "utf8");
const guard = `<script>(function(){var v=${BUILD_VERSION};var q=new URLSearchParams(location.search);if(q.get("v")!==String(v)&&!sessionStorage.getItem("survival-land-v"+v)){sessionStorage.setItem("survival-land-v"+v,"1");q.set("v",String(v));location.replace(location.pathname+"?"+q.toString()+location.hash);}})();</script>`;
const published = distIndex.replace("</head>", guard + "</head>");
writeFileSync(join(root, "index.html"), published);

for (const dir of ["assets"]) {
  const target = join(root, dir);
  if (existsSync(target)) rmSync(target, { recursive: true });
  cpSync(join(root, "dist", dir), target, { recursive: true });
}
cpSync(join(root, "dist/manifest.webmanifest"), join(root, "manifest.webmanifest"));

// Precache every published file (shell, bundle, models, HDRI, icons).
const precache = ["./", "./index.html", "./manifest.webmanifest"];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else precache.push("./" + relative(join(root, "dist"), full).split("\\").join("/"));
  }
};
walk(join(root, "dist/assets"));

const serviceWorker = `// Survival Land service worker, build v${BUILD_VERSION}.
// Versioned cache: a ?v= bump installs a fresh cache and drops the old.
const CACHE = "survival-land-v${BUILD_VERSION}";
const PRECACHE = ${JSON.stringify(precache)};
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (event.request.mode === "navigate") {
    // Network first for the page so new builds arrive; cache fallback offline.
    event.respondWith(fetch(event.request).catch(() => caches.match("./index.html")));
    return;
  }
  // Cache first for bundle/models/HDRI/icons; fill cache on first load.
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then((cached) => {
    if (cached) return cached;
    return fetch(event.request).then((response) => {
      const copy = response.clone();
      void caches.open(CACHE).then((cache) => cache.put(event.request, copy));
      return response;
    });
  }));
});
`;
writeFileSync(join(root, "sw.js"), serviceWorker);
console.log(`published survival-land build v${BUILD_VERSION}, precache ${precache.length} files`);
