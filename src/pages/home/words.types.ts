// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface HomePageWords {
  theWest: string
  astrologyNumerology: string
  india: string
  jyotish: string
  siam: string
  theMiddleKingdom: string
  korea: string
  japan: string
  anAtlasOfFate: string
  chooseWhereToTravel: (x: string | number, x2: string | number) => string
  startByGivingYour: string
  forEntertainmentOnlyThese: string
  enterBirthDetails: string
  mapOfTheTraditions: string
  oracleIsleFortuneTelling: string
  oracleIsle: string
  fortuneTelling: string
  mareFortunae: string
  seaOfHeaven: string
  hereTheStarsAre: string
  readings: (en: string | number, name: string | number, xt: string | number) => string
  chartsOfFateFrom: string
  whereToNext: string
}
