self.addEventListener('install', e => {
  e.waitUntil(caches.open('abizera-v15').then(c => c.addAll([
    './',
    './index.html',
    './manifest.json',
    './AC.jpg',
    './orange.jpg'
  ])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== 'abizera-v15').map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  // Warm Up is deleted for good - never serve it, even from old cache
  if (e.request.url.includes('warmup.html')) {
    e.respondWith(new Response('Gone', { status: 410 }));
    return;
  }

  // For index.html / home / songs.json - try network first, fall back to cache when offline
  if (e.request.url.includes('index.html') || e.request.url.endsWith('/') || e.request.url.includes('songs.json') || e.request.url.includes('songs.html')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then(res => {
          // Save a copy for offline, if it is a good response
          const copy = res.clone();
          caches.open('abizera-v15').then(c => c.put(e.request, copy));
          return res;
        })
        .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // For images, manifest, css, js - cache first, then network
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open('abizera-v15').then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
