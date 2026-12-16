// The English words of the Thai astrology reading views. The Thai is in viewWords.th.ts.
import type { ThaiViewWords } from './viewWords.types'
import { TH } from './viewWords.th'

export type { ThaiViewWords } from './viewWords.types'

export const EN: ThaiViewWords = {
  thaiBirthChartDrawing: 'Thai birth chart drawing',
  yourReading: 'Your reading',
}

export const THAI_VIEW_WORDS = { en: EN, th: TH }
