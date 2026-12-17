// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface ExportPageWords {
  enterBothDates: string
  copyFailed: string
  exportForClaude: string
  intro: string
  makeItAgain: string
  makeTheExport: string
  stop: string
  aboutCharacters: (x: string | number) => string
  thatMayBeToo: string
  of: (x: string | number, total: string | number) => string
  timeFrame: string
  custom: string
  from: string
  toLabel: string
  to: string
  maxDays: (x: string | number, MAX_YEARS: string | number, x2: string | number) => string
  timesOnTheCalendar: string
  theBirthPlace: string
  bangkok: string
  thisBirthPlaceHas: string
  person: string
  whoseCalendar: string
  changePersonHint: string
  secondPersonForCompatibility: string
  none: string
  theSecondPersonS: string
  include: string
  includeChartData: string
  includeReading: string
  periodsInTheRange: string
  dayByDayCalendar: string
  includeGoodDays: string
  charactersLines: (x: string | number, x2: string | number) => string
  copied: string
  copy: string
  downloadMd: string
  theChoicesHaveChanged: string
  promptHint: string
  arts: string
  tickOnlyTheArts: (tr: string | number, tr2: string | number) => string
  all: string
  noArts: string
}
