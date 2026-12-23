// Guarda solo la propia página para que abra sin conexión. Primero red, así nunca se queda una versión vieja.
// Los mapas y la previsión no pasan por aquí.
const CACHE = "meteo-v2.0", FILES = ["./", "manifest.webmanifest", "apple-touch-icon.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("meteo-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== "GET" || u.origin !== scope.origin) return;
  const home = u.pathname === scope.pathname || u.pathname === scope.pathname + "index.html";
  if (!home && !FILES.some(f => f !== "./" && u.pathname === scope.pathname + f)) return;
  const key = home ? "./" : e.request;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then(x => x.put(key, c))); }
    return r;
  }).catch(() => caches.match(key)));
});
