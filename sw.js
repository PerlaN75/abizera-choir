self.addEventListener('install', e => {
  e.waitUntil(caches.open('abizera-v14').then(c => c.addAll(['./index.html','./manifest.json','./icon.jpg','./orange.jpg'])));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== 'abizera-v14').map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  // Warm Up is deleted for good - never serve it, even from old cache
  if (e.request.url.includes('warmup.html')) {
    e.respondWith(new Response('Gone', { status: 410 }));
    return;
  }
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
  // Never cache index.html - always fresh, so font / move up / shake fix shows immediately
  if (e.request.url.includes('index.html') || e.request.url.endsWith('/') || e.request.url.endsWith('.web.app') || e.request.url.endsWith('abizera-choir.firebaseapp.com')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
