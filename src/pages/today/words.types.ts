// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface TodayPageWords {
  todayOverall: string
  theDayOverall: string
  ofArtsSayGood: (agree: string | number, length: string | number, x: string | number, x2: string | number) => string
  rightNow: string
  goodSlot: (x: string | number, x2: string | number, thaiList: string | number) => string
  noGoodStretch: string
  thisIsAGood: (end: string | number) => string
  nextGoodStretch: (hm: string | number, end: string | number) => string
  noStretchLaterToday: string
  downloadsACalendarFile: string
  allArtsTogetherThrough: string
  stretchHelp: string
  in: (hm: string | number, name: string | number, placeName: string | number) => string
  timesAreFor: (name: string | number, placeName: string | number) => string
  for: (name: string | number) => string
  aGeneralReadingEnter: string
  noArtIsChosen: string
  theWholeDayOnly: (x: string | number, x2: string | number, x3: string | number, thaiList: string | number) => string
  eachArtThroughDay: string
  barsHelp: (en: string | number, th: string | number) => string
  hoursCaveat: string
  detailsHowEachArt: string
  theTwelveDoubleHours: string
  whatFor: string
  timesFor: string
  bangkok: string
  birthPlace: string
  wakingHoursOnly: string
  artsToShow: string
  show: string
  showAll: string
  clearAll: string
  luckyToday: string
  luckyForDay: string
  workedOutToday: (x: string | number, x2: string | number) => string
  workedOutForDay: (x: string | number, x2: string | number) => string
  noOneChosenToday: string
  noOneChosenDay: string
  yourLifelongLuckyColours: string
  good: string
  fair: string
  poor: string
  now: string
  whyThisRatingLead: string
  bestTime: string
  wholeDayOnly: string
  hideTheReasons: string
  whyThisRating: string
  rightNowTitle: string
  forTheWholeDay: string
  today: string
}
