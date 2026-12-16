// The small store behind each saved setting (docs/architecture.md, PR 4):
// a getter plus listeners, so every component using it re-renders together.
// No React here; `useStore` in hooks.ts connects a store to components.
export interface Store<T> {
  /** The current value. Must return the same value until it changes (useSyncExternalStore needs this). */
  get: () => T
  subscribe: (listener: () => void) => () => void
  /** Tells every listener the value changed. */
  notify: () => void
}

export function createStore<T>(get: () => T): Store<T> {
  const listeners = new Set<() => void>()
  return {
    get,
    subscribe: (l) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    notify: () => listeners.forEach((l) => l()),
  }
}
