// Only static Tilt assets. Photos and records stay in Tilt's own IndexedDB.
const prefix = 'studio-tilt-shell-';
const cacheName = prefix + 'a2dc6b4bb909e028';
const local = name => new URL(name, self.registration.scope).href;
const shell = ["index.html","samples.js","manifest.webmanifest","hot-foot.webp","libheif-bundle.js","icon-32.png","icon-180.png","icon-192.png","icon-512.png"].map(local);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    shell.map(url => new Request(url, {cache:'reload'}))
  )));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== cacheName).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const key = url.href === local('./') ? local('index.html') : url.href;
  if (!shell.includes(key)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok || response.status < 500) return response;
    } catch {}
    return (await caches.open(cacheName)).match(key).then(hit => hit || Response.error());
  })());
});
