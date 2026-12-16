// The tradition the user follows most (Birth details, and the "Follow …" buttons on a split),
// kept under `bazi.tradition.v1`. It counts double when the arts are combined and settles a
// split (core/agree). None by default. Every page re-renders together when it changes.
import { createStore } from '../core/store/createStore.ts'
import { useStore } from '../core/store/hooks.ts'
import { KEYS } from '../core/store/keys.ts'
import { read, remove, write } from '../core/store/storage.ts'
import { isTradition, type TraditionId } from '../core/agree/types.ts'

let cache: { v: TraditionId | null } | null = null

export function getTradition(): TraditionId | null {
  if (!cache) {
    const v = read(KEYS.tradition)
    cache = { v: isTradition(v) ? v : null }
  }
  return cache.v
}

const store = createStore(getTradition)

export function setTradition(t: TraditionId | null): void {
  cache = { v: t }
  if (t) write(KEYS.tradition, t)
  else remove(KEYS.tradition) // storage blocked: the choice holds for this visit
  store.notify()
}

/** The user's tradition in a component, and the setter. Rendering with no browser reads none. */
export function useTradition(): [TraditionId | null, (t: TraditionId | null) => void] {
  return [useStore(store, () => null), setTradition]
}
