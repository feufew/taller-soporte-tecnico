/* Guarda el taller en el dispositivo para que la app abra al instante y funcione sin internet.
   Abre siempre lo guardado y, si hay internet, baja la versión nueva para la próxima vez.
   Si cambias la lista de archivos, sube el número de CACHE. */
const CACHE = 'taller-v2';
const BASE = [
  './', 'index.html', 'Taller_Virtual_Soporte_Tecnico.html', 'logo.svg', 'pwa.js', 'manifest.webmanifest',
  'iconos/icon-192.png', 'iconos/icon-512.png', 'iconos/apple-touch-icon.png', 'iconos/icon-maskable-512.png'
];
const GIFS = ['ironman', 'tony-explosion', 'thor', 'black-panther', 'spiderman', 'groot-baila', 'hulk', 'capitan-america', 'groot-no']
  .map(n => 'gifs/' + n + '.gif');

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
    .then(() => {
      // los GIF de las notas se guardan de a poco, sin hacer esperar a nadie
      caches.open(CACHE).then(c => GIFS.reduce((p, g) => p.then(() => c.match(g).then(m => m || c.add(g).catch(() => {}))), Promise.resolve()));
    }));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(r, { ignoreSearch: true });
    const red = fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; });
    if (guardado) { e.waitUntil(red.catch(() => {})); return guardado; }   // abre lo guardado al instante
    try { return await red; }
    catch (_) { return (r.mode === 'navigate' && await c.match('Taller_Virtual_Soporte_Tecnico.html')) || Response.error(); }
  }));
});
