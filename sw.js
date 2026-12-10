self.addEventListener('install', e => {
  e.waitUntil(caches.open('abizera-v19').then(c => c.addAll([
    './',
    './index.html',
    './manifest.json',
    './AC.jpg',
    './orange.jpg',
    './playlist.html',
    './songs.html',
    './groups.html',
    './channel.html',
    './admin_login.html',
    './login.html',
    './abaririmbyi.html',
    './songs.json'
  ])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== 'abizera-v19').map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('warmup.html')) {
    e.respondWith(new Response('Gone', { status: 410 }));
    return;
  }
  // For ALL html pages - always get fresh when online, fall back to cache when offline
  if (e.request.url.includes('.html') || e.request.url.endsWith('/') || e.request.url.endsWith('.web.app') || e.request.url.endsWith('abizera-choir.firebaseapp.com')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(res => {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open('abizera-v19').then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  if (e.request.url.includes('songs.json')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      var copy = res.clone();
      caches.open('abizera-v19').then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
