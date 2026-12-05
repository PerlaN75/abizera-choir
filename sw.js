self.addEventListener('install', e => {
  e.waitUntil(caches.open('abizera-v2').then(c => c.addAll(['./index.html','./manifest.json','./icon.jpg'])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== 'abizera-v2').map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Always get fresh songs.json from GitHub, never from cache
  if (e.request.url.includes('songs.json')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
