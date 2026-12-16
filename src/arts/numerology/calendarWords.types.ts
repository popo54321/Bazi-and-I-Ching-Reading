// The shape of the words in calendarWords.ts and calendarWords.th.ts, as a type only, so the two files
// need not import each other.

export interface NumerologyCalendarWords {
  you: string
  numerologyCalendar: string
  year: string
  month: string
  isAUniversalYear: (year: string | number, cycleLabel: string | number, x: string | number, cycleLabel2: string | number) => string
  forLifePathPersonal: (name: string | number, label: string | number) => string
  personalMonth: (x: string | number) => string
  eachDayShowsIts: string
  theLargeNumberIs: (name: string | number) => string
  chooseAPersonIn: string
  forEveryone: string
  aGeneralMoodFor: (suits: string | number) => string
  universalDay: (cycleLabel: string | number) => string
  for: (name: string | number) => string
  goodForLessGood: (x: string | number, x2: string | number, x3: string | number) => string
  personalDay: (cycleLabel: string | number) => string
  itPassesThroughThe: (master: string | number) => string
  thisDayCarriesYour: (single: string | number) => string
  thisDayIsIn: string
  thisDayMatchesYour: (ch: string | number, x: string | number) => string
}
