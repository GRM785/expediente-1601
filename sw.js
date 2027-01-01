// Guarda la web para que abra sin conexión. Cambia VERSION al publicar cambios.
const VERSION = 'seis-llaves-v33-0480b7f0';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './sonidos/tecla.wav', './sonidos/tecla2.wav', './sonidos/espacio.wav', './sonidos/retorno.wav', './sonidos/timbre.wav', './sonidos/musica.mp3', './caso.css', './caso.js', './puzle.js', './llave.js', './lupa.js', './cables.js', './tortitas.js', './piso.js', './escena.js', './sala3d.js', './dias.js', './bimbo/bimbo-lupa.png', './bimbo/bimbo-saluda.png', './bimbo/bimbo-piensa.png', './bimbo/bimbo-sorpresa.png', './bimbo/bimbo-celebra.png', './bimbo/bimbo-senala.png', './bimbo/bimbo-saluda.mp4', './bimbo/bimbo-llave.mp4'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'seis-llaves-avance').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Red primero (para recibir pruebas nuevas), caché si no hay conexión.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(VERSION).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request))
  );
});
