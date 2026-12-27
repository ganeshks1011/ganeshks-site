// Bloom service worker source. Built to sw.js by build.mjs; edit here.
const sw = self as unknown as ServiceWorkerGlobalScope;
// BLOOM service worker. Bump BUILD (and BLOOM_BUILD in index.html)
// on every deploy: a changed sw.js is what triggers the update flow, and the
// page reloads itself once when the new worker takes control.
const BUILD: string = 'b20261226-27';
const CACHE = 'bloom-again-' + BUILD;
// Critical only: page, renderer, core atlas, first plant tier, manifest.
// Other plant tiers, animals, big icons and og-image are deferred: the page
// idle-loads them after first playable frame and they runtime-cache here,
// so offline still works after the first online visit.
const CORE: string[] = ['pixi.min.js?v=' + BUILD, 'atlas-core.webp?v=' + BUILD,
  'atlas-plants-0.webp?v=' + BUILD, 'favicon.svg', 'manifest.webmanifest'];

sw.addEventListener('install', (e: any) => {
  // Manifest reload; page copy here is only the offline fallback (online
  // navigations are no-store in the fetch handler), versioned assets immutable by
  // ?v=BUILD, so precache reuses the HTTP cache instead of re-downloading
  // what first load just fetched (run-02: 1.41MB sent for 598KB critical).
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.all([
      // Offline page fallback: reuse the navigation response from the HTTP
      // cache (force-cache) instead of downloading index.html a second time
      // on first visit (run-03: 176KB gzip duplicate). The navigation cache
      // key is the arrival URL, so ask the open page for its own URL: a
      // '?v=' / '?dev=' / 'index.html?...' arrival then still reuses the one
      // download (run-08: bare './' missed and fetched the page again).
      // Falls back to a network fetch only if the HTTP cache has no copy.
      sw.clients.matchAll({ type: 'window', includeUncontrolled: true })
        .then(cs => {
          const u = cs.map(x => x.url).find(x => {
            const p = new URL(x).pathname;
            return p.endsWith('/') || p.endsWith('/index.html');
          });
          return fetch(u || './', { cache: 'force-cache' });
        })
        .then(r => { if (r.ok) return c.put('index.html', r); }).catch(() => {}),
      ...CORE.map(u =>
        fetch(u, u === 'manifest.webmanifest' ? { cache: 'reload' } : {})
          .then(r => { if (r.ok) return c.put(u, r); }).catch(() => {}))]))
    .then(() => sw.skipWaiting()));
});

sw.addEventListener('activate', (e: any) => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => sw.clients.claim()));
});

sw.addEventListener('fetch', (e: any) => {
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
      if (r.ok) {
        const copy = r.clone();
        e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {}));
      }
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
        if (!r.ok) return r;
        const copy = r.clone();
        // Chain the put so a deferred atlas is cached before the page can
        // finish loading it (fire-and-forget raced SW shutdown, run-08).
        return caches.open(CACHE).then(c => c.put(url.pathname, copy))
          .then(() => r).catch(() => r);
      })));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (!r.ok) return r;
    const copy = r.clone();
    return caches.open(CACHE).then(c => c.put(url.pathname, copy))
      .then(() => r).catch(() => r);
  }).catch(() => caches.match(url.pathname, { ignoreSearch: true })));
});

sw.addEventListener('notificationclick', (e: any) => {
  e.notification.close();
  e.waitUntil(sw.clients.openWindow('./'));
});
