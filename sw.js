// Guarda la app en el teléfono para que abra aunque no haya internet.
// Abre siempre lo guardado (rápido y sin señal) y, si hay internet, baja la versión nueva para la próxima vez.
// No toca los envíos a la hoja de Google: esos van directo y, si fallan, la app los reintenta.
const CACHE = 'control-arranque';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(nombres => Promise.all(nombres.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const red = fetch(req).then(async r => {
    if (r.ok) {
      const copia = r.clone();
      await (await caches.open(CACHE)).put(req, copia);
    }
    return r;
  });
  e.waitUntil(red.catch(() => {}));
  e.respondWith(caches.match(req, { ignoreSearch: true })
    .then(g => g || (req.mode === 'navigate' ? caches.match('index.html') : null))
    .then(g => g || red));
});
