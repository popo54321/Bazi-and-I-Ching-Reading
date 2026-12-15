// Settings shared by every page, kept in localStorage so the chart and the
// calendar always follow the same rules.
import { useSyncExternalStore } from 'react'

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

const KEY = 'bazi.shared.v1'
const listeners = new Set<() => void>()
let cache: SharedSettings | null = null

function read(): SharedSettings {
  if (cache) return cache
  let stored: Partial<SharedSettings> = {}
  try {
    stored = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}')
  } catch {
    /* ignore broken storage */
  }
  const zi = stored.ziHourRule === 'same-day' ? 'same-day' : 'next-day'
  cache = { ziHourRule: zi }
  return cache
}

export function getSharedSettings(): SharedSettings {
  return read()
}

export function setSharedSettings(patch: Partial<SharedSettings>): void {
  cache = { ...read(), ...patch }
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(cache))
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** The shared 23:00 rule and a setter; every page using it re-renders together. */
export function useZiHourRule(): [ZiHourRule, (r: ZiHourRule) => void] {
  const s = useSyncExternalStore(subscribe, read, () => DEFAULT_SHARED)
  return [s.ziHourRule, (r) => setSharedSettings({ ziHourRule: r })]
}

/** The browser's current offset from UTC in hours, e.g. 7 in Bangkok. */
export function browserUtcOffset(): number {
  return -new Date().getTimezoneOffset() / 60
}
