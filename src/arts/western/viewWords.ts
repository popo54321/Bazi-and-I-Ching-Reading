// The English words of the Western astrology reading views. The Thai is in viewWords.th.ts.
import type { WesternViewWords } from './viewWords.types'
import { TH } from './viewWords.th'

export type { WesternViewWords } from './viewWords.types'

export const EN: WesternViewWords = {
  birthChartWheel: 'Birth chart wheel',
  rising: 'Rising',
  risingSignAscendantHow: 'Rising sign (Ascendant): how you come across',
  yourReading: 'Your reading',
}

export const WESTERN_VIEW_WORDS = { en: EN, th: TH }
