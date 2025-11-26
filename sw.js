// Service Worker Ringkas untuk PWA
const CACHE_NAME = 'pantau-jnnt-v1';

// Install Event
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Fetch Event - Network First (Supaya data sentiasa live)
// Kita tak nak cache API request sebab data banjir mesti real-time
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request).catch(() => {
      return caches.match(event.request);
    })
  );
});