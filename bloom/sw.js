// BLOOM AGAIN service worker. Bump BUILD (and BLOOM_BUILD in index.html)
// on every deploy: a changed sw.js is what triggers the update flow, and the
// page reloads itself once when the new worker takes control.
const BUILD = 'b20261226-3';
const CACHE = 'bloom-again-' + BUILD;
const CORE = ['./', 'index.html', 'pixi.min.js', 'atlas.webp', 'og-image.jpg', 'favicon.svg', 'manifest.webmanifest',
  'icon-v2-192.png', 'icon-v2-512.png', 'icon-v2-maskable-512.png', 'icon-v2-180.png'];

self.addEventListener('install', e => {
  // cache:'reload' bypasses the HTTP cache (GitHub Pages sends max-age=600),
  // so precaching can never store the previous build's files.
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all(CORE.map(u =>
      fetch(u, { cache: 'reload' }).then(r => { if (r.ok) return c.put(u, r); }).catch(() => {}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const isManifest = url.pathname.endsWith('/manifest.webmanifest');
  const isPage = e.request.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname);
  if (isPage || isManifest) {
    // Page + manifest: always network, never HTTP cache, so a deploy is
    // visible on the next load even inside the max-age=600 window.
    // Cache is only an offline fallback, stored under a stable key.
    const key = isManifest ? 'manifest.webmanifest' : 'index.html';
    e.respondWith(fetch(e.request.url, { cache: 'no-store' }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
      return r;
    }).catch(() => caches.match(key, { ignoreSearch: true })));
    return;
  }
  // Assets (pixi, icons): network-first, cache fallback. Query strings are
  // version tags only, so match/store ignoring them to avoid stale variants.
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copy)); }
    return r;
  }).catch(() => caches.match(url.pathname, { ignoreSearch: true })));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./'));
});
