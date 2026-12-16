// The shape of the words in formWords.ts and formWords.th.ts, as a type only, so the two files
// need not import each other.

export interface FormWords {
  name: string
  optional: string
  eGPo: string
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
  typeATownOr: string
  typeTwoOrMore: string
  using: string
  timeZone: string
  enterTheTimeZone: string
  backToCitySearch: string
  timeZone2: string
  writtenRegionCityE: string
  howFarEastOr: string
  longitudeDegreesEastWith: string
  howFarNorthOr: string
  latitudeDegreesNorthWith: string
  summerTimeDaylightSaving: string
  howToCountThe: string
  theseOnlyChangeA: string
  countByTheSun: string
  movesTheBirthTime: string
  trueSolarTime: string
  whatIsThisAnd: string
  clocksFollowATime: string
  chineseAstrologyWasBuilt: string
  itOnlyMattersWhen: string
  birthsBetween2300: string
  countAs: string
  theNextDayThe: string
  theSameDayA: string
  decidesWhichDayA: string
  ratHourRuleEarly: string
  whyIsThereA: string
  theChineseDayStarts: string
  theSun: string
  theClock: string
  theNextDay: string
  theSameDay: string
  usualInKorea: string
  usualInKoreaThe: string
  usualForZiWei: string
  usualForZiWei2: string
  countTheBirthTime: string
  theSunAtThe: string
  theSameAsThe: (solarWord: string | number) => string
  aBirthFrom23: string
  theSameAsThe2: (ziWord: string | number) => string
  nowCountsTheBirth: (short: string | number, solarWord: string | number, ziWord: string | number) => string
  theUsualWayIn: (solarWord: string | number, ziWord: string | number) => string
  whyDoTheArts: string
  eachArtSOwn: string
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
  thaiAstrologyReadsYour: string
  nothingToChooseFor: string
}
