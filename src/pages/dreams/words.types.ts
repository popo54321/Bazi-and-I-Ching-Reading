// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.
import type { DreamTheme } from '../../sections/dreams/types.ts'

export interface DreamsWords {
  title: string
  intro: string
  notice: string
  cowAlt: string
  /** The search box: its label and the example in it. */
  search: string
  searchHint: string
  theme: string
  themes: Record<DreamTheme, string>
  /** The three books, explained once in plain words. */
  booksTitle: string
  books: { thai: string; chinese: string; western: string }
  /** The Thai belief about the time of night. */
  timingTitle: string
  timingNote: string
  /** The headings on a dream's page. */
  inPlainWords: string
  thai: string
  chinese: string
  western: string
  /** Short names of the traditions, for the tags on a card. */
  short: { thai: string; chinese: string; western: string }
  luckyNumbers: string
  numbersNote: string
  from: string
  originalLines: string
  /** When a book has nothing on this dream. */
  notInBook: string
  beliefNote: string
}
