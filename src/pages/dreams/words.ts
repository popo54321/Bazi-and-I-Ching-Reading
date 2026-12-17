// The English words of the Dream meanings page. The Thai is in words.th.ts.
import type { DreamsWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: DreamsWords = {
  title: 'Dream meanings',
  intro: 'Type what you dreamt about, or pick a group, and see what three old dream books say it means: the Thai books, the Chinese Duke of Zhou’s dream book and an American dream book from 1901. The Thai books also give lucky numbers for each dream.',
  notice: 'Dream books are beliefs, not facts. A dream cannot tell what will happen, so treat these readings as fun and as food for thought, never as a warning.',
  cowAlt: 'The cow, dreaming of the moon and stars',
  search: 'What did you dream about?',
  searchHint: 'For example: snake, teeth, water, ช้าง',
  theme: 'Group',
  themes: { animals: 'Animals', people: 'People and life events', body: 'Your body', spirit: 'Monks, temples and spirits', home: 'Home and things', nature: 'Water, fire and the sky', money: 'Money and luck' },
  booksTitle: 'Where the meanings come from',
  books: {
    thai: 'Thai dream books (ตำราทำนายฝัน): what each dream means, and lucky numbers people use for the lottery. Different books and websites give different numbers, so the page names where each set comes from.',
    chinese: 'The Duke of Zhou’s dream book (周公解夢), China’s best-known dream book. It is a list of short lines, each a dream and what it brings. The book is named after the Duke of Zhou, who lived about 3,000 years ago, but it was written down much later.',
    western: 'Ten Thousand Dreams Interpreted by Gustavus Hindman Miller, published in the United States in 1901, the best-known Western dream dictionary. It is often gloomy, so the page gives its meaning in milder words.',
  },
  timingTitle: 'Does the time of night matter?',
  timingNote: 'Thai dream books say it does. This is what they say:',
  inPlainWords: 'In plain words',
  thai: 'Thai dream books',
  chinese: 'Chinese: the Duke of Zhou’s dream book',
  western: 'Western: Miller’s dream book (1901)',
  short: { thai: 'Thai', chinese: 'Chinese', western: 'Western' },
  luckyNumbers: 'Lucky numbers',
  numbersNote: 'Each set comes from a different page, which is why they don’t match. Nobody can promise a number will win.',
  from: 'From',
  originalLines: 'The book’s own lines',
  notInBook: 'This book says nothing about this dream.',
  beliefNote: 'These are what the books say people believe. A dream cannot tell what will happen.',
}

export const DREAMS_WORDS = { en: EN, th: TH }
