import type { ReactNode } from 'react'

/** One line of the name facts: the plain label, the value, then the numerologists' name in small grey type. */
export default function Fact({ label, children }: { label: [string, string]; children: ReactNode }) {
  return (
    <p>
      <b>{label[0]}</b>: {children}
      <span className="nu-term">{label[1]}</span>
    </p>
  )
}
