// The English words of the About the arts page. The Thai is in words.th.ts.
import type { LearnPageWords } from './words.types'
import { TH } from './words.th'

export type { LearnPageWords } from './words.types'

export const EN: LearnPageWords = {
  sections: 'Sections',
  onThisPage: 'On this page',
  wordsToKnow: 'Words to know',
  furtherReading: 'Further reading',
  aboutTheArts: 'About the arts',
  whereEachArtComes: 'Where each art comes from, what people use it for and how it works. Pick an art to read about it.',
  arts: 'Arts',
  next: 'Next:',
}

export const LEARN_PAGE_WORDS = { en: EN, th: TH }
