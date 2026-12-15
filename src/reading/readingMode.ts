// Plain English or full detail: one choice for every reading on the page,
// kept in this browser. Plain English is the default, so a newcomer sees
// everyday words first and the technical detail only when they ask for it.
import { useSyncExternalStore } from 'react'

export type ReadingMode = 'plain' | 'detail'
const KEY = 'bazi.readingMode.v1'
const listeners = new Set<() => void>()

export function getReadingMode(): ReadingMode {
  try {
    return globalThis.localStorage?.getItem(KEY) === 'detail' ? 'detail' : 'plain'
  } catch {
    return 'plain'
  }
}

export function setReadingMode(m: ReadingMode): void {
  try {
    globalThis.localStorage?.setItem(KEY, m)
  } catch {
    /* storage blocked: the choice holds until reload */
  }
  listeners.forEach((l) => l())
}

export function useReadingMode(): [ReadingMode, (m: ReadingMode) => void] {
  const mode = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    getReadingMode,
    () => 'plain' as ReadingMode,
  )
  return [mode, setReadingMode]
}
