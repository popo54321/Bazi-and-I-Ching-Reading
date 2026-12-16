// The English words of the Fortune telling tab. The Thai is in words.th.ts.
import type { FortunePageWords } from './words.types.ts'
import { TH } from './words.th.ts'

export type { FortunePageWords } from './words.types.ts'

export const EN: FortunePageWords = {
  fortuneTellingArts: 'Fortune-telling arts',
}

export const FORTUNE_PAGE_WORDS = { en: EN, th: TH }
