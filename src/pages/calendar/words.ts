// The English words of the Calendar tab. The Thai is in words.th.ts.
import type { CalendarPageWords } from './words.types.ts'
import { TH } from './words.th.ts'


const EN: CalendarPageWords = {
  calendarOf: 'Calendar of:',
  sunday: 'Sunday',
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  showYourDay: (when) => `Show your day: ${when}`,
  yourDayWhen: (when) => `Your day: ${when}`,
  yourDay: 'Your day',
  close: 'Close',
}

export const CALENDAR_PAGE_WORDS = { en: EN, th: TH }
