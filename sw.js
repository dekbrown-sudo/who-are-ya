// WHO ARE YA? service worker: makes the quiz installable and lets it open with no signal.
// Quiz page and players.json are network-first, so a new day's quiz always shows when online.
// The leaderboard (/api/) is never cached.
const CACHE = 'way-v2';
const CORE = ['/', '/index.html', '/players.json', '/manifest.webmanifest', '/pwa.js', '/namefilter.js',
  '/favicon.png', '/apple-touch-icon.png', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// On a weak signal, don't leave the quiz hanging: if the network hasn't answered in
// 4 seconds and we have a saved copy, use the saved copy (and keep fetching in the background).
async function networkFirst(req, key) {
  const c = await caches.open(CACHE);
  const net = fetch(req, { cache: 'no-store' }).then(res => { if (res.ok) c.put(key || req, res.clone()); return res; });
  const hit = await c.match(key || req, { ignoreSearch: true });
  if (!hit) return net;
  const slow = new Promise(r => setTimeout(() => r(hit), 4000));
  return Promise.race([net.catch(() => hit), slow]);
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req);
  const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.startsWith('/api/')) return; // leaderboard: always live
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, '/')); return; }
  if (url.origin === location.origin && url.pathname.endsWith('.json')) { e.respondWith(networkFirst(req)); return; }
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(staleWhileRevalidate(req));
  }
});
