// Caches the app page only, so it opens offline. It never reads or sends records.
const CACHE = 'yueji-app-v1';
const PAGE = new URL('period-tracker.html', self.registration.scope).href;

async function refresh() {
  const res = await fetch(PAGE, { cache: 'no-cache' });
  if (res.ok) await (await caches.open(CACHE)).put(PAGE, res.clone());
  return res;
}
self.addEventListener('install', (e) => {
  e.waitUntil(refresh().then((r) => {
    if (!r.ok) throw new Error('app download failed');
    return self.skipWaiting();
  }));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin + u.pathname !== PAGE) return;
  const fresh = refresh();
  e.waitUntil(fresh.catch(() => {}));
  // Open the saved copy at once; an updated version appears the next time it is opened.
  e.respondWith(caches.open(CACHE).then((c) => c.match(PAGE)).then((hit) => hit || fresh));
});
