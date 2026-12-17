/* Guarda el taller en el dispositivo para que la app funcione sin internet.
   Con internet siempre pide la versión más nueva; sin internet usa la guardada.
   Si cambias la lista de archivos, sube el número de CACHE. */
const CACHE = 'taller-v1';
const ARCHIVOS = [
  './', 'index.html', 'Taller_Virtual_Soporte_Tecnico.html', 'logo.svg', 'pwa.js', 'manifest.webmanifest',
  'iconos/icon-192.png', 'iconos/icon-512.png', 'iconos/apple-touch-icon.png', 'iconos/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true })
      .then(m => m || (r.mode === 'navigate' ? caches.match('Taller_Virtual_Soporte_Tecnico.html') : undefined)))
  );
});
