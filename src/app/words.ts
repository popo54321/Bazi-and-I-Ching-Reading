// The English words of the app shell (App.tsx and app/tabs.tsx). The Thai is in words.th.ts.
import type { AppWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: AppWords = {
  backHome: 'Holy Moo: back to the home page',
  tagline: 'Good fortune from every tradition',
  testVersion: 'Test version',
  loading: 'Loading…',
  entertainmentOnly: 'For entertainment only. This app cannot predict the future.',
  allInBrowser: 'Everything is calculated in your browser.',
  home: 'Home',
  homeNote: 'Your luck today and every section',
  aboutTheArts: 'About the arts',
  whereEachArtComes: 'Where each art comes from and how it works',
  birthDetails: 'Birth details',
  birthDetailsNote: 'Enter and save the people you read for',
}

export const APP_WORDS = { en: EN, th: TH }
