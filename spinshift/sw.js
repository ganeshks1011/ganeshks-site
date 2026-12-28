// Offline shell. Bump CACHE on every release.
const CACHE = "spinshift-v2.0.0";
const ASSETS = [
  ".", "index.html", "styles.css", "manifest.webmanifest", "icon.svg",
  "icon-192.png", "icon-512.png",
  "src/app.js", "src/logic.js", "src/share.js", "src/store.js",
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true })
        .then(hit => hit || caches.match("index.html"))),
  );
});
