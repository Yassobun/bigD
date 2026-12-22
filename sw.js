// Hors ligne : réseau d'abord, copie locale si la salle n'a pas de réseau.
const CACHE = 'palier-1';
const FICHIERS = ['./', 'index.html', 'css/style.css', 'js/app.js', 'js/store.js', 'js/progression.js', 'js/programme.js', 'fonts/archivo.woff2', 'icons/icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('palier-') && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const reseau = fetch(e.request).then((r) => {
    if (r.ok) { const copie = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copie))); }
    return r;
  });
  const secours = new Promise((ok) => setTimeout(ok, 2500)).then(() => caches.match(e.request, { ignoreSearch: true }));
  e.respondWith(Promise.race([reseau, secours.then((r) => r || reseau)]).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});
