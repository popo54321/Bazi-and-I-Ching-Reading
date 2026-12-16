// The React side of the stores (docs/architecture.md, PR 4). Kept apart from
// storage.ts and createStore.ts so those stay free of React.
import { useState, useSyncExternalStore } from 'react'
import type { Store } from './createStore.ts'
import type { StorageKey } from './keys.ts'
import { readJson, writeJson } from './storage.ts'

/** A store's value in a component; `server` is the value used when rendering with no browser. */
export function useStore<T>(store: Store<T>, server: () => T = store.get): T {
  return useSyncExternalStore(store.subscribe, store.get, server)
}

export interface YearMonth {
  year: number
  month: number
}

/**
 * The year and month a calendar shows, kept under `key`. Starts at this month,
 * with anything saved laid over it. The setter merges a change and saves it.
 */
export function useMonthState(key: StorageKey): [YearMonth, (p: Partial<YearMonth>) => void] {
  const [ym, setYm] = useState<YearMonth>(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() + 1, ...readJson<Partial<YearMonth> | null>(key, {}) }
  })
  const set = (p: Partial<YearMonth>) => {
    const n = { ...ym, ...p }
    setYm(n)
    writeJson(key, n)
  }
  return [ym, set]
}
