self.addEventListener('install', e => {
  e.waitUntil(caches.open('abizera-v17').then(c => c.addAll([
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
    './songs.json'
  ])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== 'abizera-v17').map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('warmup.html')) {
    e.respondWith(new Response('Gone', { status: 410 }));
    return;
  }
  if (e.request.url.includes('index.html') || e.request.url.endsWith('/') || e.request.url.endsWith('.web.app') || e.request.url.endsWith('abizera-choir.firebaseapp.com')) {
    e.respondWith(
      caches.match('./index.html').then(cached => {
        var network = fetch('./index.html', { cache: 'no-store' }).then(res => {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open('abizera-v17').then(c => { c.put('./index.html', copy); c.put('./', copy.clone()); });
          }
          return res;
        }).catch(() => cached);
        return cached || network;
      })
    );
    return;
  }
  if (e.request.url.includes('songs.json') || e.request.url.includes('songs.html') || e.request.url.includes('playlist.html') || e.request.url.includes('groups.html') || e.request.url.includes('channel.html')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(res => {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open('abizera-v17').then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      var copy = res.clone();
      caches.open('abizera-v17').then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
