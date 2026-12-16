// The English words of the town search. The Thai is in placeWords.th.ts.
import type { PlaceWords } from './placeWords.types.ts'
import { TH } from './placeWords.th.ts'

export type { PlaceWords } from './placeWords.types.ts'

export const EN: PlaceWords = {
  searching: 'Searching…',
}

export const PLACE_WORDS = { en: EN, th: TH }
