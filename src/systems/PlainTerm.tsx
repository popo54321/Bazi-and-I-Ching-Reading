// Small pieces for "everyday words first, the art's term after in small grey
// type", used by the Thai, Vedic and Western chart cards on the Readings page.
import type { ReactNode } from 'react'

/** A heading or label: the plain words, with the term on its own line underneath. */
export function Head({ l }: { l: [string, string] }) {
  return (
    <>
      {l[0]}
      {l[1] ? <span className="small muted plain-term">{l[1]}</span> : null}
    </>
  )
}

/** The art's term after plain words, in small grey type. */
export function Note({ children }: { children: ReactNode }) {
  return <span className="small muted"> {children}</span>
}
