// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface TodayPageWords {
  todayOverall: string
  theDayOverall: string
  ofArtsSayGood: (agree: string | number, length: string | number, x: string | number, x2: string | number) => string
  rightNow: string
  good: (x: string | number, x2: string | number, thaiList: string | number) => string
  noStretchOfThis: string
  thisIsAGood: (end: string | number) => string
  nextGoodStretch: (hm: string | number, end: string | number) => string
  noStretchLaterToday: string
  downloadsACalendarFile: string
  allArtsTogetherThrough: string
  eachStretchCountsThe: string
  in: (hm: string | number, name: string | number, placeName: string | number) => string
  timesAreFor: (name: string | number, placeName: string | number) => string
  for: (name: string | number) => string
  aGeneralReadingEnter: string
  noArtIsChosen: string
  theWholeDayOnly: (x: string | number, x2: string | number, x3: string | number, thaiList: string | number) => string
  eachArtThroughThe: string
  theBarsRateEach: (en: string | number, th: string | number) => string
  eachArtRatesThe: string
  detailsHowEachArt: string
  theTwelveDoubleHours: string
  whatFor: string
  timesFor: string
  bangkok: string
  birthPlace: string
  wakingHoursOnly07: string
  artsToShow: string
  show: string
  showAll: string
  clearAll: string
  luckyColoursAndNumbers: string
  luckyColoursAndNumbers2: string
  workedOutForEach: (x: string | number, x2: string | number) => string
  workedOutForEach2: (x: string | number, x2: string | number) => string
  noOneIsChosen: string
  noOneIsChosen2: string
  yourLifelongLuckyColours: string
  good2: string
  fair: string
  poor: string
  now: string
  whyThisRating: string
  bestTime: string
  thisArtReadsThe: string
  hideTheReasons: string
  whyThisRating2: string
  rightNowInEach: string
  forTheWholeDay: string
  today: string
}
