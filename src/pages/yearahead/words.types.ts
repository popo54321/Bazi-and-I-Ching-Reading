// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface YearaheadPageWords {
  thisMonth: string
  ofSayGood: (good: string | number, rated: string | number, x: string | number, x2: string | number) => string
  howToReadThe: string
  eachArtGivesIts: string
  theArtSaysThe: string
  theArtSeesHelp: string
  theArtWarnsOf: string
  theArtSaysWhat: string
  theMarkBesideEach: string
  yearAhead: string
  theYearAheadIs: string
  twelveMonthsForFrom: (name: string | number, name2: string | number) => string
  starting: string
  artsToShow: string
  show: string
  showAll: string
  clearAll: string
  noArtIsChosen: string
  bestMonths: string
  hardestMonths: string
  monthByMonth: string
  datesToNote: string
  howEachArtReads: string
  fengShui: string
  isLeftOutIts: string
  ziWei: string
  isLeftOutBecause: string
  numerologyAndThaiSay: string
}
