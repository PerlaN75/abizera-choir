const CACHE = 'abizera-v41';
const FILES = [
  './',
  './index.html',
  './desktop.css',
  './manifest.json',
  './AC.jpg',
  './AC.jpg?v=41',
  './orange.jpg',
  './angel.jpg',
  './playlist.html',
  './songs.html',
  './groups.html',
  './channel.html',
  './admin_login.html',
  './login.html',
  './abaririmbyi.html',
  './songs.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(async c => {
      // Add one by one, so 1 missing file doesn't break install
      for (const f of FILES) {
        try { await c.add(f); } catch (err) {}
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (!e.request.url.startsWith('http')) return;

  if (e.request.url.includes('warmup.html')) {
    e.respondWith(new Response('Gone', { status: 410 }));
    return;
  }

  // HTML pages: always try network first, save fresh copy
  if (e.request.url.includes('.html') || e.request.url.endsWith('/') || e.request.url.endsWith('.web.app') || e.request.url.endsWith('abizera-choir.firebaseapp.com')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // songs.json + desktop.css: network first, offline fallback
  if (e.request.url.includes('songs.json') || e.request.url.includes('desktop.css')) {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' }).then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  // Images / CSS / JS / fonts: cache first
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
