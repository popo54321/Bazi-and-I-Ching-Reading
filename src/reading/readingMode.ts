// Plain English or full detail: one choice for every reading on the page,
// kept in this browser. Plain English is the default, so a newcomer sees
// everyday words first and the technical detail only when they ask for it.
import { KEYS, createStore, read, useStore, write } from '../core/store/index.ts'

export type ReadingMode = 'plain' | 'detail'

export function getReadingMode(): ReadingMode {
  return read(KEYS.readingMode) === 'detail' ? 'detail' : 'plain'
}

const store = createStore(getReadingMode)

export function setReadingMode(m: ReadingMode): void {
  write(KEYS.readingMode, m) // if storage is blocked, the choice holds until reload
  store.notify()
}

export function useReadingMode(): [ReadingMode, (m: ReadingMode) => void] {
  return [useStore(store, () => 'plain'), setReadingMode]
}
