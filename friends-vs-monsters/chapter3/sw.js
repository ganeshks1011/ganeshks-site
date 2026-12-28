// Friends Versus Monsters service worker, build v10.
// Versioned cache: a ?v= bump installs a fresh cache and drops the old.
const CACHE = "fvm-next-v10";
const PRECACHE = ["./","./index.html","./manifest.webmanifest","./assets/MANIFEST.md","./assets/chapter2-keyart.jpg","./assets/icons/apple-touch-icon.png","./assets/icons/icon-192.png","./assets/icons/icon-512.png","./assets/icons/icon-maskable-512.png","./assets/index-CeA8TeGE.js","./assets/models/animals/cat.glb","./assets/models/animals/dog.glb","./assets/models/animals/elephant.glb","./assets/models/animals/fish.glb","./assets/models/animals/owl.glb","./assets/models/animals/penguin.glb","./assets/models/hero.glb","./assets/models/house.glb","./assets/models/monster.glb","./assets/models/police.glb","./assets/models/props.glb","./assets/models/tree.glb","./assets/models/vault.glb","./assets/textures/house/red_slate_roof_tiles_01_diff.webp","./assets/textures/house/red_slate_roof_tiles_01_nor_gl.webp","./assets/textures/house/red_slate_roof_tiles_01_rough.webp","./assets/textures/house/rustic_stone_wall_diff.webp","./assets/textures/house/rustic_stone_wall_nor_gl.webp","./assets/textures/house/rustic_stone_wall_rough.webp","./assets/textures/house/snow_02_diff.webp","./assets/textures/house/snow_02_nor_gl.webp","./assets/textures/house/snow_02_rough.webp","./assets/textures/house/weathered_plank_siding_diff.webp","./assets/textures/house/weathered_plank_siding_nor_gl.webp","./assets/textures/house/weathered_plank_siding_rough.webp","./assets/textures/house/wood_floor_diff.webp","./assets/textures/house/wood_floor_nor_gl.webp","./assets/textures/house/wood_floor_rough.webp","./assets/textures/sky.hdr"];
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
