// Plain words with the art's term after them in small grey type (see term.ts). A string with
// no term mark shows as it is.
import { splitTerm } from '../../calendar/gooddays/term.ts'

export default function TermText({ s }: { s: string }) {
  const { text, term } = splitTerm(s)
  return (
    <>
      {text}
      {term && <span className="gd-term">{term}</span>}
    </>
  )
}
