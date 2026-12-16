// The English words of the Nine Star Ki calendar. The Thai is in calendarWords.th.ts.
import type { NinestarCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'

export type { NinestarCalendarWords } from './calendarWords.types.ts'

export const EN: NinestarCalendarWords = {
  you: 'you',
  japaneseCalendar: 'Japanese calendar',
  and: 'and',
  year: 'Year',
  month: 'Month',
  thisCalendarCovers1901: 'This calendar covers 1901 to 2099.',
  yourDirectionsThisMonth: 'Your directions this month',
  forYou: 'For you:',
  dayBoardForShort: 'Day board (for short trips and errands)',
  lunar: 'lunar',
}

export const NINESTAR_CALENDAR_WORDS = { en: EN, th: TH }
