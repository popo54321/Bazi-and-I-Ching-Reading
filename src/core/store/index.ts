// Saved settings: the key list, safe storage access and the store helpers
// (docs/architecture.md, PR 4). Files on the plain-Node calendar chain import
// keys.ts and storage.ts directly, with .ts endings, to stay clear of React.
export { ALL_KEYS, KEYS, type StorageKey } from './keys.ts'
export { read, readJson, remove, write, writeJson } from './storage.ts'
export { createStore, type Store } from './createStore.ts'
export { useMonthState, useStore, type YearMonth } from './hooks.ts'
