// The English words of the lucky colours view. The Thai is in viewWords.th.ts.
import type { LuckViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { LuckViewWords } from './viewWords.types.ts'

export const EN: LuckViewWords = {
  number: 'Number',
  numbers: 'Numbers',
}

export const LUCK_VIEW_WORDS = { en: EN, th: TH }
