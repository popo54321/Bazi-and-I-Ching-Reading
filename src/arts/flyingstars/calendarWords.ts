// The English words of the Flying Stars calendar. The Thai is in calendarWords.th.ts.
import type { FlyingstarsCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'


const EN: FlyingstarsCalendarWords = {
  flyingStarCalendar: 'Flying Star calendar',
  year: 'Year',
  month: 'Month',
  yearRange: 'This calendar covers 1901 to 2099.',
  avoid: 'Avoid',
  whereTheBadStars: 'Where the bad stars sit this month',
  suitable: 'suitable',
  avoidVerdict: 'avoid',
  neitherListedNorBarred: 'neither listed nor barred',
  nothingListed: 'nothing listed',
  clashesBirthAnimal: 'This day clashes your birth animal, so even a suitable day is better left for others.',
  almanacSuits: 'Almanac suits:',
  avoidLabel: 'Avoid:',
  dayBoard: 'Day board',
  fengShui: 'feng shui',
}

export const FLYINGSTARS_CALENDAR_WORDS = { en: EN, th: TH }
