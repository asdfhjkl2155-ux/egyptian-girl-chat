const CACHE_NAME = 'noor-platform-v142';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
/* Sun Dec 27 20:58:04 UTC 2026 */
/* Sun Dec 27 21:01:59 UTC 2026 */
/* force 1798405369 */
/* 1798405470 */
/* 1798405805 */
/* 1798405818 */
/* 1798406286 */
