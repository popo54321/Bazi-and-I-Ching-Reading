// The English words of the reading view. The Thai is in viewWords.th.ts.
import type { ReadingViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { ReadingViewWords } from './viewWords.types.ts'

export const EN: ReadingViewWords = {
  howToShowThe: 'How to show the reading',
  plainEnglish: 'Plain English',
  fullDetail: 'Full detail',
  yourReading: 'Your reading',
  everydayWordsFirstTap: 'Everyday words first. Tap “Show the detail” under any part for the full traditional reading.',
  showTheDetail: 'Show the detail',
  thisReadingIsGenerated: 'This reading is generated in your browser from classical rules. It is for reflection, not a prediction of fate.',
}

export const READING_VIEW_WORDS = { en: EN, th: TH }
