// The test version's separate storage (HANDOVER "Test version (next)"). The live
// app must keep its 34 keys exactly as they are; the test version works on
// `next:` copies, made once from the live data on its first run.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { channelOf } from './channel.ts'
import { ALL_KEYS, KEYS } from '../store/keys.ts'
import { NEXT_COPIED, NEXT_PREFIX, copyLiveDataOnce, keyPrefix } from '../store/storage.ts'

const g = globalThis as { localStorage?: Storage }

function memoryStorage(start: Record<string, string> = {}) {
  const mem = new Map(Object.entries(start))
  const ls = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
  } as Storage
  return { mem, ls }
}

/** storage.ts as a fresh module, built for the given channel. */
async function storageFor(channel: 'live' | 'next') {
  vi.resetModules()
  vi.stubEnv('VITE_CHANNEL', channel === 'next' ? 'next' : '')
  return import('../store/storage.ts')
}

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('channel', () => {
  it('is the test version only when asked for by name', () => {
    expect(channelOf('next')).toBe('next')
    expect(channelOf(undefined)).toBe('live')
    expect(channelOf('')).toBe('live')
    expect(channelOf('main')).toBe('live')
  })

  it('puts a prefix in front of the keys in the test version only', () => {
    expect(keyPrefix('live')).toBe('')
    expect(keyPrefix('next')).toBe('next:')
  })
})

describe('copying the live data once', () => {
  it('copies every live key that holds something, and leaves the live keys alone', () => {
    const live = Object.fromEntries(ALL_KEYS.map((k, i) => [k, `value ${i}`]))
    const { mem, ls } = memoryStorage(live)
    expect(copyLiveDataOnce(ls)).toBe(true)
    for (const k of ALL_KEYS) {
      expect(mem.get(NEXT_PREFIX + k)).toBe(live[k])
      expect(mem.get(k)).toBe(live[k])
    }
    expect(ALL_KEYS).toHaveLength(34)
    expect(mem.has(NEXT_COPIED)).toBe(true)
    // 34 live keys, 34 copies and the marker.
    expect(mem.size).toBe(69)
  })

  it('skips keys with nothing saved', () => {
    const { mem, ls } = memoryStorage({ [KEYS.people]: '{"people":{}}' })
    copyLiveDataOnce(ls)
    expect(mem.get('next:' + KEYS.people)).toBe('{"people":{}}')
    expect(mem.has('next:' + KEYS.lang)).toBe(false)
  })

  it('runs only once', () => {
    const { mem, ls } = memoryStorage({ [KEYS.lang]: 'th' })
    expect(copyLiveDataOnce(ls)).toBe(true)
    mem.set(KEYS.lang, 'en')
    mem.delete('next:' + KEYS.lang)
    expect(copyLiveDataOnce(ls)).toBe(false)
    expect(mem.has('next:' + KEYS.lang)).toBe(false)
  })

  it('copies nothing when the test version already has data of its own', () => {
    const { mem, ls } = memoryStorage({ [KEYS.lang]: 'th', [KEYS.people]: 'live people', ['next:' + KEYS.lang]: 'en' })
    expect(copyLiveDataOnce(ls)).toBe(false)
    expect(mem.has('next:' + KEYS.people)).toBe(false)
    expect(mem.get('next:' + KEYS.lang)).toBe('en')
  })
})

describe('storage in each version', () => {
  it('live: the keys as they are, nothing copied, no prefix', async () => {
    const { mem, ls } = memoryStorage({ [KEYS.lang]: 'th' })
    g.localStorage = ls
    const s = await storageFor('live')
    expect(s.read(KEYS.lang)).toBe('th')
    s.write(KEYS.match, 'x')
    s.writeJson(KEYS.today, { a: 1 })
    s.remove(KEYS.lang)
    expect([...mem.keys()].sort()).toEqual([KEYS.match, KEYS.today].sort())
    expect([...mem.keys()].some((k) => k.startsWith('next:'))).toBe(false)
    for (const k of ALL_KEYS) expect(s.storageKey(k)).toBe(k)
  })

  it('test version: copies the live data on first use, then the two never touch', async () => {
    const { mem, ls } = memoryStorage({ [KEYS.lang]: 'th', [KEYS.people]: '{"me":1}' })
    g.localStorage = ls
    const s = await storageFor('next')
    expect(s.read(KEYS.lang)).toBe('th')
    expect(s.readJson(KEYS.people, null)).toEqual({ me: 1 })
    expect(mem.has(NEXT_COPIED)).toBe(true)
    // Changes in the test version stay there...
    s.write(KEYS.lang, 'en')
    s.writeJson(KEYS.match, { b: 2 })
    expect(mem.get(KEYS.lang)).toBe('th')
    expect(mem.has(KEYS.match)).toBe(false)
    expect(mem.get('next:' + KEYS.match)).toBe('{"b":2}')
    // ...and changes in the live app do not reach it.
    mem.set(KEYS.people, '{"me":2}')
    expect(s.readJson(KEYS.people, null)).toEqual({ me: 1 })
    s.remove(KEYS.people)
    expect(mem.get(KEYS.people)).toBe('{"me":2}')
    for (const k of ALL_KEYS) expect(s.storageKey(k)).toBe('next:' + k)
  })

  it('test version: a later start does not copy again', async () => {
    const { mem, ls } = memoryStorage({ [KEYS.lang]: 'th' })
    g.localStorage = ls
    ;(await storageFor('next')).read(KEYS.lang)
    mem.set(KEYS.people, 'new live people')
    const again = await storageFor('next')
    expect(again.read(KEYS.people)).toBeNull()
    expect(again.read(KEYS.lang)).toBe('th')
  })

  it('test version: blocked storage does not throw', async () => {
    const boom = () => {
      throw new Error('blocked')
    }
    g.localStorage = { getItem: boom, setItem: boom, removeItem: boom } as unknown as Storage
    const s = await storageFor('next')
    expect(s.read(KEYS.lang)).toBeNull()
    expect(() => s.write(KEYS.lang, 'en')).not.toThrow()
  })
})
