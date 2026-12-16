/// <reference types="vite/client" />
// Which version of the app this build is (HANDOVER "Test version (next)").
//   'live': the app everyone uses, built from `main` and served at /Destiny-Atlas/.
//   'next': Po's test version, built from the `next` branch with `vite build --mode next`
//           (the VITE_CHANNEL line in .env.next) and served at /Destiny-Atlas/next/.
// No React here: the plain-Node calendar script loads this through storage.ts. In plain
// Node `import.meta.env` does not exist (hence the `?.`), so there it counts as live.
export type Channel = 'live' | 'next'

export function channelOf(value: string | undefined): Channel {
  return value === 'next' ? 'next' : 'live'
}

const env = import.meta.env as { VITE_CHANNEL?: string } | undefined

export const CHANNEL: Channel = channelOf(env?.VITE_CHANNEL)

/** True in the test version only. */
export const IS_NEXT: boolean = CHANNEL === 'next'
