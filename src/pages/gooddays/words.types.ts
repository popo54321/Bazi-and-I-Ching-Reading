// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface GooddaysPageWords {
  whatFor: string
  from: string
  daysToSearch: string
  whichDays: string
  anyDay: string
  weekdaysOnly: string
  weekendsOnly: string
  sortBy: string
  bestScoreFirstThen: string
  date: string
  timesFor: string
  bangkok: string
  birthPlace: string
  anotherTown: string
  hoursAreLocalTime: (placeName: string | number) => string
  findATown: string
  typeATownName: string
  pickATownFrom: (placeName: string | number) => string
  wakingHoursOnly07: string
  useMyChart: string
  born: (name: string | number, birth: string | number) => string
  addToYourPhone: string
  tickTheDaysYou: string
  eachEventCovers: string
  theDaySBest: string
  theWholeDay: string
  downloadTheBest: (x: string | number) => string
  bangkok2: string
  goodDayFinder: string
  goodOrFairDays: (length: string | number, length2: string | number) => string
  showTheBest10: string
  showEveryDayBest: string
  showEveryDayIn: string
  eachArtSMark: string
  allArtsTogetherSearches: (MAX_ALL: string | number) => string
  searchesUpToDays: (MAX_ONE: string | number) => string
  enterBirthDetailsOn: string
  noOneIsMarked: string
  withoutAChartThe: string
  ziWeiNeedsA: string
  tickToAddThis: string
  addToTheCalendar: (iso: string | number) => string
  score: string
  hideEachArtS: string
  showEachArtS: string
  allCulturesTogether: string
  all: (length: string | number) => string
  eachArtJudgesEvery: string
  theArtsReadTogether: (nameEn: string | undefined, name: string) => string
  good: string
  fair: string
  poor: string
  now: string
  whyThisRating: string
  bestTime: string
  hideTheAlmanacDetails: string
  detailsTheFullChinese: string
  forThisZiWei: (x: string | number, thaiList: string | number) => string
  detailsHowEachArt: string
}
