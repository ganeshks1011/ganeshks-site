// Survival Land service worker, build v4.
// Versioned cache: a ?v= bump installs a fresh cache and drops the old.
const CACHE = "survival-land-v4";
const PRECACHE = ["./","./index.html","./manifest.webmanifest","./assets/MANIFEST.md","./assets/icons/apple-touch-icon.png","./assets/icons/icon-192.png","./assets/icons/icon-512.png","./assets/icons/icon-maskable-512.png","./assets/index-DM1hCMpF.js"];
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
