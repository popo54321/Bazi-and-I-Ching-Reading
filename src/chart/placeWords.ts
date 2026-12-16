// The English words of the town search. The Thai is in placeWords.th.ts.
import type { PlaceWords } from './placeWords.types'
import { TH } from './placeWords.th'

export type { PlaceWords } from './placeWords.types'

export const EN: PlaceWords = {
  searching: 'Searching…',
}

export const PLACE_WORDS = { en: EN, th: TH }
