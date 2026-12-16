// Safe localStorage access (docs/architecture.md, PR 4). Every call goes through
// globalThis.localStorage? inside try/catch, so a browser with no storage, or
// with storage blocked or full, never throws: reads give null or the fallback,
// writes are skipped. No React here: the plain-Node calendar script may load it.
//
// The test version (channel 'next', HANDOVER "Test version (next)") shares the
// browser storage with the live app, because both live on popo54321.github.io.
// So there every key gets the `next:` prefix, and the live keys are only read
// once, to copy them over on the first run. The live app uses the keys as they are.
import { CHANNEL, type Channel } from '../channel/channel.ts'
import { ALL_KEYS, type StorageKey } from './keys.ts'

/** What the test version puts in front of every key. */
export const NEXT_PREFIX = 'next:'
/** Set once the test version has copied the live data, so it never copies again. */
export const NEXT_COPIED = 'next:copied.v1'

export function keyPrefix(channel: Channel): string {
  return channel === 'next' ? NEXT_PREFIX : ''
}

/**
 * The test version's first run in this browser: copies every live key that holds
 * something to its `next:` copy, so the people saved in the live app come along.
 * It copies nothing if any `next:` key already exists, and runs only once (the
 * NEXT_COPIED marker). The live keys are only read, never changed. Returns
 * whether it copied.
 */
export function copyLiveDataOnce(ls: Pick<Storage, 'getItem' | 'setItem'>): boolean {
  if (ls.getItem(NEXT_COPIED) !== null) return false
  const hasNext = ALL_KEYS.some((k) => ls.getItem(NEXT_PREFIX + k) !== null)
  if (!hasNext) {
    for (const k of ALL_KEYS) {
      const v = ls.getItem(k)
      if (v !== null) ls.setItem(NEXT_PREFIX + k, v)
    }
  }
  ls.setItem(NEXT_COPIED, new Date().toISOString())
  return !hasNext
}

const PREFIX = keyPrefix(CHANNEL)
let copyChecked = PREFIX === ''

/** The real localStorage name of a key in this build: the key itself in the live app. */
export function storageKey(key: StorageKey): string {
  if (!copyChecked) {
    copyChecked = true
    try {
      if (globalThis.localStorage) copyLiveDataOnce(globalThis.localStorage)
    } catch {
      /* storage blocked or full: start empty */
    }
  }
  return PREFIX + key
}

/** The stored string, or null when missing or storage is unavailable. */
export function read(key: StorageKey): string | null {
  try {
    return globalThis.localStorage?.getItem(storageKey(key)) ?? null
  } catch {
    return null
  }
}

export function write(key: StorageKey, value: string): void {
  try {
    globalThis.localStorage?.setItem(storageKey(key), value)
  } catch {
    /* storage full or blocked: the value holds until reload */
  }
}

export function remove(key: StorageKey): void {
  try {
    globalThis.localStorage?.removeItem(storageKey(key))
  } catch {
    /* storage blocked */
  }
}

/**
 * The stored JSON value, or `fallback` when missing, unreadable or not valid JSON.
 * The value is not checked: callers keep their own checks. A stored `null` comes back as null.
 */
export function readJson<T>(key: StorageKey, fallback: T): T {
  const raw = read(key)
  if (raw === null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson(key: StorageKey, value: unknown): void {
  try {
    globalThis.localStorage?.setItem(storageKey(key), JSON.stringify(value))
  } catch {
    /* storage full or blocked: the value holds until reload */
  }
}
