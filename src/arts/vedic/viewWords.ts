// The English words of the Hindu astrology reading views. The Thai is in viewWords.th.ts.
import type { VedicViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { VedicViewWords } from './viewWords.types.ts'

export const EN: VedicViewWords = {
  lagna: 'Lagna',
  yourReading: 'Your reading',
}

export const VEDIC_VIEW_WORDS = { en: EN, th: TH }
