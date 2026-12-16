// The English words of the person pickers. The Thai is in words.th.ts.
import type { PeopleWords } from './words.types'
import { TH } from './words.th'

export type { PeopleWords } from './words.types'

export const EN: PeopleWords = {
  me: 'me',
  locked: 'Locked',
  me2: ' (me)',
  readingFor: 'Reading for',
  addOrEditPeople: 'Add or edit people…',
}

export const PEOPLE_WORDS = { en: EN, th: TH }
