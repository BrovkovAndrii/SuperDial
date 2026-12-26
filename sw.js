// Keeps the app itself for offline start: the network first, the stored copy when there is none
const CACHE = 'superdial';
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // no-cache: the browser asks GitHub whether the file has changed, every time
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(response => {
    const copy = response.clone();
    if (response.ok) e.waitUntil(caches.open(CACHE).then(cache => cache.put(e.request, copy)));
    return response;
  }).catch(() => caches.match(e.request)));
});
