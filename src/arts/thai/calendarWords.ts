// The English words of the Thai astrology calendar. The Thai is in calendarWords.th.ts.
import type { ThaiCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'

export type { ThaiCalendarWords } from './calendarWords.types.ts'

export const EN: ThaiCalendarWords = {
  you: 'you',
  thaiCalendar: 'Thai calendar ปฏิทินโหราศาสตร์ไทย',
  year: 'Year',
  month: 'Month',
  theThaiCalendarHere: 'The Thai calendar here covers 1890 to 2235.',
  lunarDatesHolyDays: 'Lunar dates, holy days and day rules follow the traditional Thai calendar (สุริยยาตร์) and the standard textbook of Luang Wisan Darunkorn. วันพระ are the Buddhist observance days on the 8th and 15th of each half-month.',
  aTraditionalWeddingDay: 'A traditional wedding day.',
  watchesOfTheDay: 'Watches of the day (ยามอัฐกาล)',
  each1HourWatch: 'Each 1½-hour watch is ruled by a planet. Thai custom starts important things in a watch ruled by a planet that is good for you or for the task.',
  forThisLunarMonth: 'ดิถีมหาสูญ for this lunar month (a mild warning in some books).',
  moonSMansionThai: "Moon's mansion ฤกษ์ (Thai time)",
  planetsChangingSign: 'Planets changing sign',
}

export const THAI_CALENDAR_WORDS = { en: EN, th: TH }
