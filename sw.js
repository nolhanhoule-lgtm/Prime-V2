// Réseau d'abord, copie locale si hors ligne
const ok = (u) => u.startsWith(self.registration.scope) || u.startsWith('https://cdn.jsdelivr.net/');
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !ok(e.request.url)) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const c = r.clone(); caches.open('prysm').then((k) => k.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
