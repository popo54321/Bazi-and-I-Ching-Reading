// The shape of the planner's words (words.ts and words.th.ts), as a type only, so the two files
// need not import each other.

export interface PlannerWords {
  /** What to do on each kind of day, keyed by the day officer (建除). */
  tip: Record<string, string>
  /** "Brings: opportunity". */
  brings: (what: string) => string
  you: { good: string; bad: string }
  clash: { day: string; year: string }
  friend: { day: string; year: string }
  direction: (dir: string) => string
  wear: string
  together: string
  /** The page. */
  viewPlain: string
  viewArts: string
  title: (month: string, year: number) => string
  intro: (name: string) => string
  noPerson: string
  prevMonth: string
  nextMonth: string
  thisMonth: string
  best: string
  noBest: string
  key: string
  keyBadge: string
  /** The small print under the grid: where each part comes from. */
  howTitle: string
  how: string[]
  /** Print my year. */
  printButton: string
  printHelp: string
  printNow: string
  back: string
  preparing: (done: number, all: number) => string
  printTitle: (name: string) => string
  printFor: (from: string, to: string, born: string) => string
  printHowTo: string
  yearAtAGlance: string
  monthOutlook: string
  months: string[]
  weekdays: string[]
}
