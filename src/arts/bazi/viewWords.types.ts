// The shape of the words in viewWords.ts and viewWords.th.ts, as a type only, so the two files
// need not import each other.

export interface BaziViewWords {
  fourPillars: string
  dayMaster: string
  dayAndHourPillars: string
  trueSolarTime: string
  clockTime: string
  minFromClock: (x: string | number, solarCorrectionMinutes: string | number) => string
  emptySpot: string
  none: string
  fiveElementBalance: string
  visible: (count: string | number) => string
  visibleStemsAndBranches: string
  yourLifeInTen: string
  showTheTenYears: string
  age: string
  now: string
  periodTapHelp: string
  yearByYear: (startYear: string | number, endYear: string | number) => string
  yearlyPillarsIn: string
  year: string
  overall: string
  whatToExpect: string
  detailsForBaziReaders: string
  notes: string
  noCommonSymbolicStars: string
  noCombinationsOrClashes: string
  mingGua: string
  profileReading: string
}
