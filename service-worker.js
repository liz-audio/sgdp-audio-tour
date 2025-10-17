
const STATIC_CACHE = 'sgdp-shell-v6';
const AUDIO_CACHE  = 'sgdp-audio-v6';
const TILE_CACHE   = 'sgdp-tiles-v2';
const CDN_CACHE    = 'sgdp-cdn-v2';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then(c => c.addAll([
    './',
    './index.html',
    './public/styles.css',
    './public/app.js',
    './public/scripts.json',
    './public/icons/icon-192.png',
    './public/icons/icon-512.png'
  ])));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (url.pathname.includes('/public/audio/')) {
    event.respondWith((async () => {
      const cache = await caches.open(AUDIO_CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  if (url.hostname.includes('tile.openstreetmap') || url.hostname.includes('openstreetmap.fr')) {
    event.respondWith((async () => {
      const cache = await caches.open(TILE_CACHE);
      const cached = await cache.match(req, { ignoreSearch: true });
      if (cached) return cached;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  if (url.hostname.includes('unpkg.com')) {
    event.respondWith((async () => {
      const cache = await caches.open(CDN_CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;
      const res = await fetch(req);
      if (res.ok) cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  event.respondWith(caches.match(req).then(r => r || fetch(req)));
});
