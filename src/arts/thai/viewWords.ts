// The English words of the Thai astrology reading views. The Thai is in viewWords.th.ts.
import type { ThaiViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { ThaiViewWords } from './viewWords.types.ts'

export const EN: ThaiViewWords = {
  thaiBirthChartDrawing: 'Thai birth chart drawing',
  yourReading: 'Your reading',
}

export const THAI_VIEW_WORDS = { en: EN, th: TH }
