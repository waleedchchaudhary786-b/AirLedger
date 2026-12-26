// Lets the site open without a connection after one visit, and makes later visits quicker.
// Pages come from the network first, so a new version is never hidden. Hashed files never change, so they come from the cache.
const C = 'lahore-air-ledger-1', MAX = 90
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== C).map((n) => caches.delete(n)))).then(() => self.clients.claim())))
const keep = async (req, res) => { if (res && res.ok && res.type === 'basic') { const c = await caches.open(C); await c.put(req, res.clone()); const k = await c.keys(); if (k.length > MAX) await Promise.all(k.slice(0, k.length - MAX).map((r) => c.delete(r))) } return res }
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url)
  if (r.method !== 'GET' || u.origin !== location.origin) return
  if (r.mode === 'navigate') return e.respondWith(fetch(r).then((x) => keep(r, x)).catch(async () => (await caches.match(r, { ignoreSearch: true })) || Response.error()))
  if (u.pathname.includes('/assets/')) return e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((x) => keep(r, x))))
  e.respondWith(fetch(r).then((x) => keep(r, x)).catch(async () => (await caches.match(r)) || Response.error()))
})
// the first visit loads files before this worker exists, so the page sends their names over
self.addEventListener('message', (e) => { if (Array.isArray(e.data)) e.waitUntil(caches.open(C).then((c) => Promise.all(e.data.map(async (u) => { if (!(await c.match(u))) { try { const r = await fetch(u); if (r.ok) await c.put(u, r) } catch { /* offline */ } } })))) })
