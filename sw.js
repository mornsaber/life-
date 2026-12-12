/**
 * Offline support for the installed app (and any browser that has opened it once online).
 *
 * On install it caches every file the game can load (precache.js: the code, styles, bundled fonts,
 * icons and all the flags), so nothing you haven't happened to see yet goes missing offline.
 * Code and pages: network first (the latest when online), the cache when offline. Images and fonts:
 * cache first (they never change between versions). Saves live in localStorage and are never touched.
 * A new version (new precache.js) installs alongside the old one and replaces it on the next load.
 */
importScripts('precache.js');
const CACHE = `lifesim-${self.OFFLINE_VERSION ?? 'dev'}`;
const ASSET = /\.(svg|png|woff2|ico)$/;
// An image the cache somehow lacks: an empty picture, never the HTML page.
const BLANK = () => new Response('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="15"/>', { headers: { 'Content-Type': 'image/svg+xml' } });

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // In batches, and a missing file doesn't sink the rest.
    const files = self.OFFLINE_FILES ?? ['./', './index.html'];
    for (let i = 0; i < files.length; i += 40) {
      await Promise.all(files.slice(i, i + 40).map((f) => cache.add(new Request(f, { cache: 'reload' })).catch(() => {})));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('lifesim-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (ASSET.test(url.pathname)) {
    event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit ?? fetch(request).then((r) => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
      return r;
    }).catch(BLANK)));
    return;
  }
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) { const copy = response.clone(); caches.open(CACHE).then((cache) => cache.put(request, copy)); }
        return response;
      })
      .catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit ?? (request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))),
  );
});
