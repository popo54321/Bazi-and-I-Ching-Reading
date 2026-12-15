// The full name at birth (and the name in use now) for each saved person, kept in this browser.
import { useSyncExternalStore } from 'react'
import type { YRule } from './numerology'

export interface NameEntry {
  /** Full name at birth, as on the birth certificate. */
  birth?: string
  /** Name used now (nickname, married name), optional. */
  current?: string
  /** Name in Thai script, optional. */
  thai?: string
  y?: YRule
}

const KEY = 'bazi.numerologyNames.v1'
const listeners = new Set<() => void>()
let cache: Record<string, NameEntry> | null = null

function load(): Record<string, NameEntry> {
  if (cache) return cache
  try {
    cache = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') ?? {}
  } catch {
    cache = {}
  }
  return cache!
}

export function setNameEntry(id: string, e: NameEntry): void {
  cache = { ...load(), [id]: e }
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(cache))
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l())
}

export function useNameEntry(id: string | undefined): NameEntry {
  const all = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    load,
    load,
  )
  return (id && all[id]) || {}
}
