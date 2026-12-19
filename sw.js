'use strict';
const CACHE = 'aiinfo-v187';
// registered as sw.js?n=1 when the visitor only turned on notifications: no caching, no fetch handling
const NOTIFY_ONLY = /[?&]n=1/.test(self.location.search);
const SHELL = ['./', '/style.css?v=265', '/ai.js?v=265', '/sources.js?v=265', '/core.js?v=265', '/search.js?v=265', '/fastlab.js?v=265', '/scamlab.js?v=265', '/welcome.js?v=265', '/compare.js?v=265', '/tools.js?v=265', '/quiz.js?v=265', '/dict.js?v=265', '/language.js?v=265', '/settings.js?v=265', '/legal.js?v=265', '/weather.js?v=265', '/feed.js?v=265', '/quote.js?v=265', '/extras.js?v=265', '/app.js?v=265', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'favicon.ico', 'icon-512.png', 'icon-maskable-512.png'];
// read-only API answers that are safe to show instantly and refresh in the background
const API_OK = /^\/api\/x\/(feed|search|article|news|digest|weather|define)$/;
const FRESH = 5 * 60 * 1000, STALE = 6 * 3600 * 1000, MAXN = 60;
self.addEventListener('install', e => {
  if (NOTIFY_ONLY) { e.waitUntil(self.skipWaiting()); return; }
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    try { if (self.registration.navigationPreload) await self.registration.navigationPreload.enable(); } catch (_) {}
    if (NOTIFY_ONLY) { await self.clients.claim(); return; }
    const ks = await caches.keys();
    const old = ks.filter(k => (/^aiinfo-/.test(k) && k !== CACHE) || k === 'ai-v9-videos'); // the old video cache goes too: the site has no videos any more
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
async function trim(c) {
  const ks = (await c.keys()).filter(r => API_OK.test(new URL(r.url).pathname));
  for (let i = 0; i < ks.length - MAXN; i++) await c.delete(ks[i]);
}
// stamp a copy with the time it was stored so we can judge its age later
async function stamp(res) {
  const h = new Headers(res.headers); h.set('x-sw-time', String(Date.now()));
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: h });
}
async function apiFetch(e, req, key) {
  const c = await caches.open(CACHE);
  const hit = await c.match(key);
  const age = hit ? Date.now() - Number(hit.headers.get('x-sw-time') || 0) : Infinity;
  const net = fetch(req).then(async res => {
    if (res.ok) { try { const copy = await stamp(res.clone()); await c.put(key, copy); trim(c); } catch (_) {} }
    return res;
  }).catch(() => null);
  if (hit && age < FRESH) return hit;                       // fresh: no network wait at all
  if (hit && age < STALE) { e.waitUntil(net); return hit; } // stale-while-revalidate
  const res = await net;                                    // too old: try the network first
  return res || hit || new Response('{"ok":false,"error":"offline"}', { status: 503, headers: { 'content-type': 'application/json' } });
}
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const cs = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./');
  })());
});
self.addEventListener('fetch', e => {
  if (NOTIFY_ONLY) return;
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.headers.has('range') || req.headers.has('x-ver-check')) return;
  if (url.pathname.startsWith('/api/')) {
    if (!API_OK.test(url.pathname)) return;
    e.respondWith(apiFetch(e, req, new Request(url.href)));
    return;
  }
  const nav = req.mode === 'navigate';
  const key = nav ? new Request(url.origin + '/') : req;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(key);
    const net = (async () => {
      let res = nav && e.preloadResponse ? await e.preloadResponse : null;
      if (!res) res = await fetch(req);
      if (res && res.ok && !(res.headers.get('cache-control') || '').includes('no-store')) c.put(key, res.clone()).catch(() => {});
      return res;
    })().catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const res = await net;
    return res || (await c.match(new Request(url.origin + '/'))) || new Response('Offline', { status: 503, headers: { 'content-type': 'text/plain' } });
  })());
});
