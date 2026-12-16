// The English words of the home page. The Thai is in words.th.ts.
import type { HomePageWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: HomePageWords = {
  hello: (name) => (name ? `Hello, ${name}!` : 'Hello there!'),
  luckToday: (name) => (name ? `Today’s luck for ${name}` : 'Today’s luck'),
  generalReading: 'This is a general reading. Add a birth date and the cow will read your own luck every day.',
  seeToday: 'See today’s good times',
  enterBirthDetails: 'Enter birth details',
  entertainmentOnly: 'For entertainment only: these are the old arts’ own rules, worked out for you. They cannot tell what will happen.',
  pickTopic: 'What would you like to look at?',
  byCulture: 'Read your chart the way one culture does',
  cultureReadings: (name) => `${name} readings`,
  comingLater: 'Coming later',
  laterNote: 'Sections we plan to add. They are placeholders for now: nothing is in them yet.',
  placeholder: 'Placeholder, not started',
  more: 'More',
  cowHello: 'The Holy Moo cow, with a gold halo, waving hello',
}

export const HOME_PAGE_WORDS = { en: EN, th: TH }
