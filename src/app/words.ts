// The English words of the app shell (App.tsx and app/tabs.tsx). The Thai is in words.th.ts.
import type { AppWords } from './words.types.ts'
import { TH } from './words.th.ts'

export type { AppWords } from './words.types.ts'

export const EN: AppWords = {
  destinyAtlasBackTo: 'Destiny Atlas: back to the map',
  yourChartAndYour: 'Your chart and your good days, from six traditions',
  loading: 'Loading…',
  forEntertainmentOnlyThis: 'For entertainment only. This app cannot predict the future.',
  everythingIsCalculatedIn: 'Everything is calculated in your browser.',
  atlas: 'Atlas',
  theMapOfEvery: 'The map of every tradition',
  aboutTheArts: 'About the arts',
  whereEachArtComes: 'Where each art comes from and how it works',
  birthDetails: 'Birth details',
  enterAndSaveThe: 'Enter and save the people you read for',
}

export const APP_WORDS = { en: EN, th: TH }
