self.addEventListener('install', e => {
  e.waitUntil(caches.open('abizera-v3').then(c => c.addAll(['./index.html','./manifest.json','./icon.jpg'])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== 'abizera-v3').map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Always get fresh songs.json from Hosting, never from cache
  if (e.request.url.includes('songs.json')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  // Never cache songs.html - always fresh, so bug fixes show immediately
  if (e.request.url.includes('songs.html')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
