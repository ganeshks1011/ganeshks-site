// BLOOM service worker. Bump BUILD (and BLOOM_BUILD in index.html)
// on every deploy: a changed sw.js is what triggers the update flow, and the
// page reloads itself once when the new worker takes control.
const BUILD = 'b20261226-22';
const CACHE = 'bloom-again-' + BUILD;
// Critical only: page, renderer, core atlas, first plant tier, manifest.
// Other plant tiers, animals, big icons and og-image are deferred: the page
// idle-loads them after first playable frame and they runtime-cache here,
// so offline still works after the first online visit.
const CORE = ['pixi.min.js?v=' + BUILD, 'atlas-core.webp?v=' + BUILD,
  'atlas-plants-0.webp?v=' + BUILD, 'favicon.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  // Manifest reload; page copy here is only the offline fallback (online
  // navigations are no-store in the fetch handler), versioned assets immutable by
  // ?v=BUILD, so precache reuses the HTTP cache instead of re-downloading
  // what first load just fetched (run-02: 1.41MB sent for 598KB critical).
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all([
      // Offline page fallback: reuse the navigation response from the HTTP
      // cache (force-cache) instead of downloading index.html a second time
      // on first visit (run-03: 176KB gzip duplicate). Falls back to a
      // network fetch only if the HTTP cache has no copy.
      fetch('./', { cache: 'force-cache' })
        .then(r => { if (r.ok) return c.put('index.html', r); }).catch(() => {}),
      ...CORE.map(u =>
        fetch(u, u === 'manifest.webmanifest' ? { cache: 'reload' } : {})
          .then(r => { if (r.ok) return c.put(u, r); }).catch(() => {}))]))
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
  // Versioned assets (pixi, atlases): cache-first within this build's cache
  // (old caches are deleted on activate), network fills misses and
  // runtime-caches deferred atlases/icons for offline.
  if (/\/(pixi\.min\.js|atlas-[a-z0-9-]+\.webp)$/.test(url.pathname)) {
    e.respondWith(caches.match(url.pathname, { ignoreSearch: true }).then(hit => hit ||
      fetch(e.request).then(r => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copy)); }
        return r;
      })));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(url.pathname, copy)); }
    return r;
  }).catch(() => caches.match(url.pathname, { ignoreSearch: true })));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./'));
});
