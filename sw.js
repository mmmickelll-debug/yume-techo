// Yume Techo · funciona sin internet. Cambia VERSION cuando subas una versión nueva de index.html.
var VERSION = 'yume-techo-v1';
var ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // Google y lo externo van directo
  if (req.mode === 'navigate' || /index\.html$|\/$/.test(new URL(req.url).pathname)) {
    // Primero internet (para recibir mejoras); si no hay, la copia guardada
    e.respondWith(fetch(req).then(function (res) {
      var copia = res.clone(); caches.open(VERSION).then(function (c) { c.put('index.html', copia); }); return res;
    }).catch(function () { return caches.match('index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) {
    return hit || fetch(req).then(function (res) { var copia = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copia); }); return res; });
  }));
});
