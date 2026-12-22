// Wordt bij het bouwen ingevuld door vite.config.ts.
const CACHE = 'hapklaar-__VERSION__';
const FILES = __FILES__;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('hapklaar-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  // Pagina: eerst het netwerk (nieuwe versie), anders de bewaarde kopie.
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(x => (x.ok ? x : Promise.reject())).catch(() => caches.match('./', { ignoreVary: true })));
  else e.respondWith(caches.match(r, { ignoreVary: true }).then(x => x || fetch(r)));
});
