// The English words of the Zi Wei reading views. The Thai is in viewWords.th.ts.
import type { ZiweiViewWords } from './viewWords.types.ts'
import { TH } from './viewWords.th.ts'

export type { ZiweiViewWords } from './viewWords.types.ts'

export const EN: ZiweiViewWords = {
  ziWeiDouShu: 'Zi Wei Dou Shu',
  ziWeiDouShu2: 'Zi Wei Dou Shu needs the birth time: the two-hour period of birth decides the Life palace and where most stars fall. Add a birth time to see the chart.',
  male: 'Male',
  female: 'Female',
  and: ' and ',
  profileReading: 'Profile reading',
  noMainStar: 'no main star',
}

export const ZIWEI_VIEW_WORDS = { en: EN, th: TH }
