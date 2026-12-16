// The English words of the Nine Star Ki reading views. The Thai is in viewWords.th.ts.
import type { NinestarViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { NinestarViewWords } from './viewWords.types.ts'

export const EN: NinestarViewWords = {
  nineStarKi: 'Nine Star Ki',
  profileReading: 'Profile reading',
}

export const NINESTAR_VIEW_WORDS = { en: EN, th: TH }
