// The shape of the Dream meanings section's data (data.ts). Types only.
import type { Both, Entry, Source } from '../content.types.ts'

/** The groups a dream sits in, in the order of the filter. */
export const DREAM_THEMES = ['animals', 'people', 'body', 'spirit', 'home', 'nature', 'money'] as const
export type DreamTheme = (typeof DREAM_THEMES)[number]

/** The lucky numbers one Thai page gives for a dream, with where they come from. */
export interface LuckyNumbers {
  /** As the page gives them: single digits and two- or three-digit numbers. */
  digits: string[]
  /** The page or book they come from, as shown beside them: "ไทยรัฐ", "Thairath". */
  from: Both
}

/** What the Thai dream books say. */
export interface ThaiReading {
  says: Both
  /** The lucky numbers, one set per page: pages often disagree, so each keeps its own. */
  numbers: LuckyNumbers[]
}

/** What the Chinese Duke of Zhou's dream book (周公解夢) says. */
export interface ChineseReading {
  says: Both
  /** The book's own lines, word for word, as on Wikisource. */
  lines: string[]
}

/** What Miller's Ten Thousand Dreams Interpreted (1901) says. */
export interface WesternReading {
  says: Both
}

/** One dream: what you saw, and what each tradition says it means. */
export interface Dream extends Entry {
  theme: DreamTheme
  icon: string
  /** More words people might type for it, in either language: "serpent", "อสรพิษ". */
  keywords: string[]
  thai?: ThaiReading
  chinese?: ChineseReading
  western?: WesternReading
  /** A calm, everyday word to finish on: what to take from it, with no fear. */
  calm: Both
}

/** The Thai belief about the time of night a dream comes, with its source. */
export interface DreamTiming {
  /** One line per watch of the night. */
  watches: { when: Both; says: Both }[]
  source: Source
}
