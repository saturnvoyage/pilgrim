/* Lightweight Offline Cache (Stale-While-Revalidate for Core Shell & Visited 3D Shrines) */
const CACHE_NAME = 'pilgrim-atlas-v3';
const CORE_SHELL = [
  './',
  './index.html',
  './css/style.css',
  './js/data/shrines.js',
  './js/modules/audio.js',
  './js/modules/map.js',
  './js/modules/arch-kit.js',
  './js/modules/scene-host.js',
  './js/app.js',
  './manifest.webmanifest'
];

self.addEventListener('install', function (ev) {
  ev.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(CORE_SHELL); })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function (ev) {
  if (ev.request.method !== 'GET') return;
  const url = new URL(ev.request.url);
  if (url.origin !== self.location.origin) return;
  ev.respondWith(
    caches.match(ev.request).then(function (cached) {
      const fetched = fetch(ev.request).then(function (resp) {
        if (resp && resp.status === 200) {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(ev.request, clone); });
        }
        return resp;
      }).catch(function () { return cached; });
      return cached || fetched;
    })
  );
});
