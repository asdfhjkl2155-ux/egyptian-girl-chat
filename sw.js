const CACHE_NAME = 'noor-chat-v119';

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  // Network first - don't serve stale cache
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});
