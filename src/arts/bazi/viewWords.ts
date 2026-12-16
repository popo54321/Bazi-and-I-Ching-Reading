// The English words of the Bazi reading views. The Thai is in viewWords.th.ts.
import type { BaziViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { BaziViewWords } from './viewWords.types.ts'

export const EN: BaziViewWords = {
  fourPillars: 'Four pillars',
  dayMaster: 'Day Master',
  dayAndHourPillars: '. Day and hour pillars use ',
  trueSolarTime: 'true solar time',
  clockTime: 'clock time',
  minFromClock: (x, solarCorrectionMinutes) => ` (${x}${solarCorrectionMinutes} min from clock)`,
  emptySpot: 'empty spot',
  none: 'none',
  fiveElementBalance: 'Five-element balance 五行',
  visible: (count) => `${count} visible`,
  visibleStemsAndBranches: 'Visible = stems and branches you can see. Percent uses the 10-point scheme: each stem 10 points, each branch 10 points shared by its hidden stems (6/3/1, 7/3 or 10), and the month branch counted twice because it sets the season.',
  yourLifeInTen: 'Your life in ten-year periods (luck pillars 大運)',
  showTheTenYears: 'Show the ten years in this luck pillar',
  age: 'age',
  now: 'now',
  tapAPeriodTo: 'Tap a period to see each of its ten years. The top word is what the first five years are about, the bottom word the last five. Green means a good stretch for you, gold a mix, red a harder one.',
  yearByYear: (startYear, endYear) => `Year by year, ${startYear}–${endYear}`,
  yearlyPillarsIn: 'yearly pillars 流年 in',
  year: 'Year',
  overall: 'Overall',
  whatToExpect: 'What to expect',
  detailsForBaziReaders: 'Details for Bazi readers',
  notes: 'Notes',
  noCommonSymbolicStars: 'No common symbolic stars fall in this chart.',
  noCombinationsOrClashes: 'No combinations or clashes between your own pillars.',
  mingGua: 'Ming Gua',
  profileReading: 'Profile reading 八字批命',
}

export const BAZI_VIEW_WORDS = { en: EN, th: TH }
