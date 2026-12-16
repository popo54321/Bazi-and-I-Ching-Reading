// The shape of the words in formWords.ts and formWords.th.ts, as a type only, so the two files
// need not import each other.

export interface FormWords {
  name: string
  optional: string
  nameExample: string
  birthDate: string
  birthTime: string
  asOnTheClock: string
  timeUnknown: string
  gender: string
  male: string
  female: string
  whyDoWeAsk: string
  aFewArtsCount: string
  tenYearLuckZi: string
  birthPlace: string
  townPlaceholder: string
  typeTwoOrMore: string
  using: string
  timeZoneLower: string
  enterTheTimeZone: string
  backToCitySearch: string
  timeZone: string
  writtenRegionCityE: string
  eastWestLabel: string
  longitudeHint: string
  northSouthLabel: string
  latitudeHint: string
  summerTimeDaylightSaving: string
  birthTimeRules: string
  rulesHelp: string
  countByTheSun: string
  movesTheBirthTime: string
  trueSolarTime: string
  whatIsThis: string
  clocksFollowATime: string
  chineseAstrologyWasBuilt: string
  itOnlyMattersWhen: string
  lateBirths: string
  countAs: string
  nextDayRule: string
  sameDayRule: string
  lateBirthHelp: string
  ratHourRuleEarly: string
  whyAChoice: string
  theChineseDayStarts: string
  theSun: string
  theClock: string
  theNextDay: string
  theSameDay: string
  usualInKorea: string
  usualInKoreaYaja: string
  usualForZiWei: string
  usualForZiWeiClassical: string
  countTheBirthTime: string
  localSunTime: string
  sameAsBoxAbove: (solarWord: string | number) => string
  lateBirthCountsAs: string
  sameAsChoiceAbove: (ziWord: string | number) => string
  nowCountsTheBirth: (short: string | number, solarWord: string | number, ziWord: string | number) => string
  usualWayForArt: (solarWord: string | number, ziWord: string | number) => string
  whyDoTheArts: string
  eachArtsOwnWay: string
  koreanSajuZiWei: string
  koreanSaju: string
  mostKoreanCalendarApps: string
  ziWei: string
  ziWeiUsesOnly: string
  thaiAstrology: string
  aNewDayStarts: string
  n0600TheTextbook: string
  sunriseAtTheBirth: string
  midnightTheCalendarDate: string
  decidesWhichWeekdayYou: string
  birthWeekday: string
  whyDoesThisMatter: string
  thaiNote: string
  othersNote: string
}
