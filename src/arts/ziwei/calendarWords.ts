// The English words of the Zi Wei calendar. The Thai is in calendarWords.th.ts.
import type { ZiweiCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'

export type { ZiweiCalendarWords } from './calendarWords.types.ts'

export const EN: ZiweiCalendarWords = {
  thisPerson: 'this person',
  ziWeiCalendarAnd: 'Zi Wei calendar 紫微 · 流月 and 流日',
  year: 'Year',
  month: 'Month',
  thisCalendarCovers1901: 'This calendar covers 1901 to 2099.',
  thisCalendarReadsA: 'This calendar reads a personal Zi Wei chart, which needs a birth date and time. Add a birth time for the person on the first tab.',
  goodDay: 'good day',
  takeCare: 'take care',
  theWordInEach: 'The word in each square is the part of your life the day touches (its palace in your chart). 初一 marks the first day of a lunar month, when the month palace moves on.',
}

export const ZIWEI_CALENDAR_WORDS = { en: EN, th: TH }
