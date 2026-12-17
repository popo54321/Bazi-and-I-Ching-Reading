// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.
import type { Culture } from '../../sections/festivals/types.ts'

export interface FestivalWords {
  title: string
  intro: string
  notice: string
  cowAlt: string
  culture: string
  cultures: Record<Culture, string>
  /** The year switch: "Year", "Previous year", "Next year". */
  year: string
  prevYear: string
  nextYear: string
  /** "Next up: Loy Krathong, in 5 days". */
  nextUp: (name: string, days: number) => string
  /** The line over the list: how many festivals are shown for the year. */
  shown: (n: number, year: number) => string
  /** A tag on a card whose days are over this year. */
  passed: string
  /** Short weekday names, Sunday first, and month names. */
  weekdays: readonly string[]
  months: readonly string[]
  /** "every year" note under a date that has no day in the chosen year. */
  noDate: string
  when: string
  thisYear: string
  laterYears: string
  whatFor: string
  offerings: string
  whatToDo: string
  avoid: string
  goodDays: string
  goodDaysIntro: string
  /** The button that opens Good days: "Find a good day". */
  findDay: string
  alsoCalled: string
  beliefNote: string
}
