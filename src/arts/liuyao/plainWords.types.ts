// The shapes of the words in plainWords.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { YaoTone } from './liuyao.types.ts'
import type { Relative, Spirit } from './terms.ts'

export interface YaoView {
  /** What each relative (六親) stands for, as it reads inside a sentence: "money and things". */
  rel: Record<Relative, string>
  /** What each spirit (六神) colours the line with: "good news". */
  spirit: Record<Spirit, string>
  /** The marks on a line. */
  mark: { you: string; them: string; moving: string; empty: string; key: string }
  head: { line: string; stands: string; marks: string }
  chartTitle: string
  chartNote: string
  /** "Becomes" before what a changing line turns into. */
  becomes: string
  /** The line the app follows for a question: "your own line" or "the line for money and things". */
  useHint: (use: Relative | '世', dispute: boolean) => string
  /** What to do, by how the cast leans. */
  advice: Record<YaoTone, string>
  pointsLead: string
  noKey: string
  now: string
  leads: string
  classic: string
  details: string
  /** The marks as the details list them. */
  marksKey: string
  summary: (o: { label: string; palace: string; element: string; stage: string; voids: string }) => string
}
