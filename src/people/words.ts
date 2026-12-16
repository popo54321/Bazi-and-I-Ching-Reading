// The English words of the person pickers. The Thai is in words.th.ts.
import type { PeopleWords } from './words.types.ts'
import { TH } from './words.th.ts'


const EN: PeopleWords = {
  me: 'me',
  locked: 'Locked',
  meSuffix: ' (me)',
  readingFor: 'Reading for',
  addOrEditPeople: 'Add or edit people…',
}

export const PEOPLE_WORDS = { en: EN, th: TH }
