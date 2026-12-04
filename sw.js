self.addEventListener('install', e => {
  e.waitUntil(caches.open('abizera-v1').then(c => c.addAll(['./index.html','./manifest.json','./icon.jpg'])));
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
