// The English words of the Western astrology calendar. The Thai is in calendarWords.th.ts.
import type { WesternCalendarWords } from './calendarWords.types.ts'
import { TH } from './calendarWords.th.ts'

export type { WesternCalendarWords } from './calendarWords.types.ts'

export const EN: WesternCalendarWords = {
  westernAstrologyCalendar: 'Western astrology calendar',
  year: 'Year',
  month: 'Month',
  thisCalendarCovers1700: 'This calendar covers 1700 to 2200.',
  timesAreInThis: "Times are in this device's time zone. Each day shows the Moon's sign at noon, moon phases, planets changing sign and planets turning backwards (retrograde) or forwards.",
  retrogradePeriodsIn: (year) => `Retrograde periods in ${year}`,
  whenAPlanetSeems: 'When a planet seems to move backwards, its matters slow down and come back for review. Mercury retrograde is the best known: double-check messages, travel and contracts.',
  to: 'to',
  moonIn: 'Moon in',
  atNoon: 'at noon',
  text: '',
  noExactSlowPlanet: 'No exact slow-planet aspects to your chart on this day.',
  planetaryHours: 'Planetary hours',
  planetsAtNoon: 'Planets at noon',
}

export const WESTERN_CALENDAR_WORDS = { en: EN, th: TH }
