// The shape of the words in calendarWords.ts and calendarWords.th.ts, as a type only, so the two files
// need not import each other.

export interface WesternCalendarWords {
  westernAstrologyCalendar: string
  year: string
  month: string
  thisCalendarCovers1700: string
  timesAreInThis: string
  retrogradePeriodsIn: (year: string | number) => string
  whenAPlanetSeems: string
  to: string
  moonIn: string
  atNoon: string
  text: string
  noExactSlowPlanet: string
  planetaryHours: string
  planetsAtNoon: string
}
