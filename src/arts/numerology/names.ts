// The full name at birth (and the name in use now) for each saved person, kept in this browser.
import { KEYS, createStore, readJson, useStore, writeJson } from '../../core/store/index.ts'
import type { YRule } from './numerology.ts'

export interface NameEntry {
  /** Full name at birth, as on the birth certificate. */
  birth?: string
  /** Name used now (nickname, married name), optional. */
  current?: string
  /** Name in Thai script, optional. */
  thai?: string
  y?: YRule
}

let cache: Record<string, NameEntry> | null = null

function load(): Record<string, NameEntry> {
  if (cache) return cache
  cache = readJson<Record<string, NameEntry> | null>(KEYS.numerologyNames, {}) ?? {}
  return cache
}

const store = createStore(load)

export function setNameEntry(id: string, e: NameEntry): void {
  cache = { ...load(), [id]: e }
  writeJson(KEYS.numerologyNames, cache)
  store.notify()
}

export function useNameEntry(id: string | undefined): NameEntry {
  const all = useStore(store)
  return (id && all[id]) || {}
}
