/**
 * LifePath Offline-First Service Worker (Zero-Subfolder Root Release)
 * Pre-caches every application asset on install and serves cache-first for reliable offline Android PWA startup.
 * © 2026 Dr. Yohanis Ewunetu
 */
const CACHE_NAME = 'lifepath-flat-v1.0.1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './db.js',
  './locales-en.js',
  './locales-am.js',
  './charts.js',
  './modules-core.js',
  './modules-wellbeing.js',
  './app.js',
  './manifest.json',
  './favicon.svg',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './NotoSansEthiopic-Regular.ttf',
  './NotoSansEthiopic-Bold.ttf'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Navigation requests (opening PWA icon while offline / airplane mode)
  if (event.request.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html', { ignoreSearch: true }).then((cachedPage) => {
        const net = fetch(event.request)
          .then((res) => {
            if (res && res.status === 200) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put('./index.html', clone));
            }
            return res;
          })
          .catch(() => cachedPage);
        return cachedPage || net;
      })
    );
    return;
  }

  // Cache-first with background refresh for all local assets
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) {
        fetch(event.request)
          .then((res) => {
            if (res && res.status === 200 && res.type === 'basic') {
              caches.open(CACHE_NAME).then((c) => c.put(event.request, res.clone()));
            }
          })
          .catch(() => {});
        return cached;
      }
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true }));
    })
  );
});
