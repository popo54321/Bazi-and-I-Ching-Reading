// Destiny Atlas service worker: keeps the app working with no connection.
// The page itself is fetched fresh when online (so updates arrive) and from
// the cache when offline. Built files have a hash in their name, so they are
// served from the cache once stored. Fonts are cached the same way.
const CACHE = 'destiny-atlas-v1'
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']

// The files the page needs: index.html and every script, stylesheet and icon it links to.
async function precache() {
  const cache = await caches.open(CACHE)
  const res = await fetch('./', { cache: 'no-store' })
  if (!res.ok) return
  const html = await res.clone().text()
  await cache.put('./', res)
  const urls = new Set(['./manifest.webmanifest', './favicon.svg', './icons/icon-192.png', './icons/icon-512.png'])
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const u = new URL(m[1], self.registration.scope)
    if (u.origin === self.location.origin) urls.add(u.href)
  }
  await Promise.all([...urls].map((u) => cache.add(u).catch(() => {})))
  // Drop built files that the new page no longer uses.
  const keep = new Set([...urls].map((u) => new URL(u, self.registration.scope).href))
  for (const req of await cache.keys()) {
    const u = new URL(req.url)
    if (u.origin === self.location.origin && u.pathname.includes('/assets/') && !keep.has(u.href)) await cache.delete(req)
  }
}

self.addEventListener('install', (e) => {
  e.waitUntil(precache().then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (req.mode === 'navigate') {
    // Fresh page when online, the stored one when not.
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put('./', res.clone()))
          return res
        })
        .catch(() => caches.match('./', { ignoreSearch: true }).then((r) => r || Response.error())),
    )
    return
  }
  if (url.origin !== self.location.origin && !FONT_HOSTS.includes(url.hostname)) return
  // Stored copy first; otherwise fetch and store it.
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok || res.type === 'opaque') {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy))
          }
          return res
        }),
    ),
  )
})

// The page asks for a refresh of the stored files after an update.
self.addEventListener('message', (e) => {
  if (e.data === 'refresh') e.waitUntil(precache())
})
