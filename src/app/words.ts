// The English words of the app shell (App.tsx and app/tabs.tsx). The Thai is in words.th.ts.
import type { AppWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: AppWords = {
  backToMap: 'Destiny Atlas: back to the map',
  tagline: 'Your chart and your good days, from six traditions',
  testVersion: 'Test version',
  loading: 'Loading…',
  entertainmentOnly: 'For entertainment only. This app cannot predict the future.',
  allInBrowser: 'Everything is calculated in your browser.',
  atlas: 'Atlas',
  atlasNote: 'The map of every tradition',
  aboutTheArts: 'About the arts',
  whereEachArtComes: 'Where each art comes from and how it works',
  birthDetails: 'Birth details',
  birthDetailsNote: 'Enter and save the people you read for',
}

export const APP_WORDS = { en: EN, th: TH }
