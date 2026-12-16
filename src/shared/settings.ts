// Settings shared by every page, kept in localStorage so the chart and the
// calendar always follow the same rules.
// Store imports end in .ts: calendar files on the plain-Node CLI chain import this file's types.
import { createStore } from '../core/store/createStore.ts'
import { useStore } from '../core/store/hooks.ts'
import { KEYS } from '../core/store/keys.ts'
import { readJson, writeJson } from '../core/store/storage.ts'

/**
 * How to treat 23:00–00:00 (the late Zi hour).
 * - 'next-day': the day pillar changes at 23:00 (classical rule, the default).
 * - 'same-day': the day pillar changes at midnight; 23:00–00:00 is still a 子 hour.
 */
export type ZiHourRule = 'next-day' | 'same-day'

export interface SharedSettings {
  ziHourRule: ZiHourRule
}

export const DEFAULT_SHARED: SharedSettings = { ziHourRule: 'next-day' }

let cache: SharedSettings | null = null

function read(): SharedSettings {
  if (cache) return cache
  const stored = readJson<Partial<SharedSettings>>(KEYS.shared, {}) // broken storage reads as {}
  const zi = stored.ziHourRule === 'same-day' ? 'same-day' : 'next-day'
  cache = { ziHourRule: zi }
  return cache
}

const store = createStore(read)

export function getSharedSettings(): SharedSettings {
  return read()
}

export function setSharedSettings(patch: Partial<SharedSettings>): void {
  cache = { ...read(), ...patch }
  writeJson(KEYS.shared, cache)
  store.notify()
}

/** The shared 23:00 rule and a setter; every page using it re-renders together. */
export function useZiHourRule(): [ZiHourRule, (r: ZiHourRule) => void] {
  const s = useStore(store, () => DEFAULT_SHARED)
  return [s.ziHourRule, (r) => setSharedSettings({ ziHourRule: r })]
}

/** The browser's current offset from UTC in hours, e.g. 7 in Bangkok. */
export function browserUtcOffset(): number {
  return -new Date().getTimezoneOffset() / 60
}
