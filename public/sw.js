// Holy Moo service worker: keeps the app working with no connection.
// The page itself is fetched fresh when online (so updates arrive) and from
// the cache when offline. Built files have a hash in their name, so they are
// served from the cache once stored. Fonts are cached the same way.
//
// Two copies of this file run on the same site (HANDOVER "Test version (next)"):
// the live app's at /Destiny-Atlas/sw.js and the test version's at
// /Destiny-Atlas/next/sw.js?channel=next. The live one's scope also covers
// /Destiny-Atlas/next/, so it leaves every request under next/ alone. Caches are
// shared by the whole site, so each copy keeps to caches with its own name.
const CHANNEL = new URL(self.location.href).searchParams.get('channel') === 'next' ? 'next' : 'live'
const CACHE_START = CHANNEL === 'next' ? 'holy-moo-next-' : 'destiny-atlas-'
const CACHE = CACHE_START + 'v1'
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com']

/** True for a request this worker must not touch: the test version's files, seen by the live worker. */
function belongsToOtherChannel(url) {
  if (CHANNEL === 'next' || url.origin !== self.location.origin) return false
  return url.pathname.startsWith(new URL('next/', self.registration.scope).pathname)
}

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
    if (u.origin === self.location.origin && !belongsToOtherChannel(u)) urls.add(u.href)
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
      // Only this copy's old caches: the other copy's are not ours to delete.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_START) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  // The test version's pages and files: straight to the network (or to its own worker).
  if (belongsToOtherChannel(url)) return
  if (req.mode === 'navigate') {
    // Fresh page when online, the stored one when not.
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put('./', res.clone()))
          return res
        })
        .catch(() =>
          caches
            .open(CACHE)
            .then((c) => c.match('./', { ignoreSearch: true }))
            .then((r) => r || Response.error()),
        ),
    )
    return
  }
  if (url.origin !== self.location.origin && !FONT_HOSTS.includes(url.hostname)) return
  // The newest build's stamp ("Check for a new version"): always from the network.
  if (url.origin === self.location.origin && url.pathname.endsWith('/version.json')) return
  // Stored copy first; otherwise fetch and store it.
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(req)).then(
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
