// The offline worker, public/sw.js, run with a stand-in for the browser. Two copies
// share the site (HANDOVER "Test version (next)"): the live one must leave the test
// version's address alone, and neither may delete the other's cache.
import swText from '../../public/sw.js?raw'
import { describe, expect, it } from 'vitest'
import { serviceWorkerUrl } from './install.ts'

const SITE = 'https://popo54321.github.io/Destiny-Atlas/'

type Handler = (e: unknown) => void

/** Loads sw.js as the browser would at `script` (an address relative to SITE), with a scope of its folder. */
function loadWorker(script: string, cacheNames: string[] = []) {
  const location = new URL(script, SITE)
  const handlers = new Map<string, Handler>()
  const deleted: string[] = []
  const self = {
    location,
    registration: { scope: new URL('./', location).href },
    addEventListener: (type: string, h: Handler) => handlers.set(type, h),
    skipWaiting: () => Promise.resolve(),
    clients: { claim: () => Promise.resolve() },
  }
  const cache = { match: async () => undefined, put: async () => {}, add: async () => {}, keys: async () => [] }
  const caches = {
    open: async () => cache,
    keys: async () => cacheNames,
    delete: async (n: string) => (deleted.push(n), true),
  }
  const fetch = async () => new Response('page')
  new Function('self', 'caches', 'fetch', swText)(self, caches, fetch)
  /** True when the worker answers the request itself; false when it lets the browser go to the network. */
  const handles = (url: string, mode: 'navigate' | 'no-cors' = 'no-cors') => {
    let answered = false
    handlers.get('fetch')!({ request: { url: new URL(url, SITE).href, method: 'GET', mode }, respondWith: () => (answered = true) })
    return answered
  }
  const activate = async () => {
    let done: Promise<unknown> = Promise.resolve()
    handlers.get('activate')!({ waitUntil: (p: Promise<unknown>) => (done = p) })
    await done
    return deleted
  }
  return { handles, activate }
}

describe('offline worker', () => {
  it('registers at the right address in each version', () => {
    expect(serviceWorkerUrl('live')).toBe('./sw.js')
    expect(serviceWorkerUrl('next')).toBe('./sw.js?channel=next')
  })

  it('live: answers its own pages and files', () => {
    const live = loadWorker('sw.js')
    expect(live.handles('./', 'navigate')).toBe(true)
    expect(live.handles('./#today', 'navigate')).toBe(true)
    expect(live.handles('assets/index-abc.js')).toBe(true)
    expect(live.handles('https://fonts.gstatic.com/x.woff2')).toBe(true)
    expect(live.handles('https://example.com/x.js')).toBe(false)
  })

  it('always fetches version.json from the network, so "Check for a new version" sees the newest build', () => {
    expect(loadWorker('sw.js').handles('version.json?t=1')).toBe(false)
    expect(loadWorker('next/sw.js?channel=next').handles('next/version.json')).toBe(false)
  })

  it('live: leaves everything under next/ to the network or the test version', () => {
    const live = loadWorker('sw.js')
    expect(live.handles('next/', 'navigate')).toBe(false)
    expect(live.handles('next/#today', 'navigate')).toBe(false)
    expect(live.handles('next/assets/index-abc.js')).toBe(false)
    expect(live.handles('next/sw.js?channel=next')).toBe(false)
    expect(live.handles('next/manifest.webmanifest')).toBe(false)
    // Only the folder itself: a file whose name starts with "next" is still the live app's.
    expect(live.handles('nextstep.png')).toBe(true)
  })

  it('test version: answers its own pages and files', () => {
    const next = loadWorker('next/sw.js?channel=next')
    expect(next.handles('next/', 'navigate')).toBe(true)
    expect(next.handles('next/assets/index-abc.js')).toBe(true)
  })

  it('each copy deletes only its own old caches', async () => {
    const names = ['destiny-atlas-v0', 'destiny-atlas-v1', 'holy-moo-next-v0', 'holy-moo-next-v1', 'something-else']
    expect(await loadWorker('sw.js', names).activate()).toEqual(['destiny-atlas-v0'])
    expect(await loadWorker('next/sw.js?channel=next', names).activate()).toEqual(['holy-moo-next-v0'])
  })
})
