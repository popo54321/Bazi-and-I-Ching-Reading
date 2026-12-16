// The English words of the lucky colours view. The Thai is in viewWords.th.ts.
import type { LuckViewWords } from './viewWords.types'
import { TH } from './viewWords.th'

export type { LuckViewWords } from './viewWords.types'

export const EN: LuckViewWords = {
  number: 'Number',
  numbers: 'Numbers',
}

export const LUCK_VIEW_WORDS = { en: EN, th: TH }
