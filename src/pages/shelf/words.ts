// The English words shared by the list sections (herbs, charms, places to pray).
// The Thai is in words.th.ts.
import type { ShelfWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: ShelfWords = {
  all: 'All',
  fillingTitle: 'Being filled in',
  fillingText: 'We are still writing this part. Check back soon.',
  noMatch: 'Nothing here matches yet.',
  showAll: 'Show everything',
  back: 'Back to the list',
  sources: 'Where this comes from',
  count: (n) => (n === 1 ? '1 entry so far' : `${n} entries so far`),
  cowAlt: 'The cow, waiting for this page to be filled in',
}

export const SHELF_WORDS = { en: EN, th: TH }
