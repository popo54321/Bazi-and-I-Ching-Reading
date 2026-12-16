// The English words of the Hindu astrology reading views. The Thai is in viewWords.th.ts.
import type { VedicViewWords } from './viewWords.types'
import { TH } from './viewWords.th'

export type { VedicViewWords } from './viewWords.types'

export const EN: VedicViewWords = {
  lagna: 'Lagna',
  yourReading: 'Your reading',
}

export const VEDIC_VIEW_WORDS = { en: EN, th: TH }
