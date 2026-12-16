// The English words of the Atlas home page. The Thai is in words.th.ts.
import type { HomePageWords } from './words.types.ts'
import { TH } from './words.th.ts'

export type { HomePageWords } from './words.types.ts'

export const EN: HomePageWords = {
  theWest: 'The West',
  astrologyNumerology: 'Astrology · Numerology',
  india: 'India',
  jyotish: 'भारत · Jyotish',
  siam: 'Siam',
  theMiddleKingdom: 'The Middle Kingdom',
  korea: 'Korea',
  japan: 'Japan',
  anAtlasOfFate: 'An atlas of fate',
  chooseWhereToTravel: (x) => `Choose where to travel${x}. Each land reads your birth the way its own masters do.`,
  startByGivingYour: 'Start by giving your birth details, then choose a land on the map to read your chart its way.',
  forEntertainmentOnlyThese: 'For entertainment only: these are the old arts’ own rules, worked out for you. They cannot tell what will happen.',
  enterBirthDetails: 'Enter birth details',
  mapOfTheTraditions: 'Map of the traditions: the West, India, Siam, the Middle Kingdom, Korea and Japan',
  oracleIsleFortuneTelling: 'Oracle Isle: fortune telling',
  oracleIsle: 'Oracle Isle',
  fortuneTelling: 'Fortune telling 易',
  mareFortunae: 'Mare Fortunae',
  seaOfHeaven: 'Sea of Heaven 天海',
  hereTheStarsAre: 'here the stars are read',
  readings: (en, name) => `${en}: ${name} readings`,
  chartsOfFateFrom: 'charts of fate from six traditions',
  whereToNext: 'Where to next',
}

export const HOME_PAGE_WORDS = { en: EN, th: TH }
