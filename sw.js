// Guarda la app en el teléfono para que funcione sin internet.
// Cuando hay conexión, descarga en segundo plano la versión nueva (si la hay).
// Si cambias algún archivo, sube el número de versión.
const CACHE = 'horas-v16';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(claves => Promise.all(claves.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Responde primero desde el teléfono y, si hay internet, actualiza en segundo plano.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async cache => {
      const guardado = await cache.match(e.request, { ignoreSearch: true });
      const red = fetch(e.request)
        .then(resp => { if (resp && resp.ok) cache.put(e.request, resp.clone()); return resp; })
        .catch(() => guardado || cache.match('./index.html'));
      return guardado || red;
    })
  );
});
