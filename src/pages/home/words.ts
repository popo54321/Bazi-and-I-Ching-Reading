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
  comingSoon: 'Coming soon',
  soonNote: 'New sections we are working on. Each one shows up here when it is ready.',
  herbs: 'Herbs and remedies',
  herbsNote: 'Plants from East and West, and what each is good for',
  charms: 'Charms',
  charmsNote: 'Lucky stones, and how to make your own bracelet',
  pray: 'Places to pray',
  prayNote: 'Which temple or shrine to visit for love, work, money or health, and how to pray there',
  more: 'More',
  cowHello: 'The Holy Moo cow, with a gold halo, waving hello',
  cowHerbs: 'The cow holding a sprig of herbs',
  cowBracelet: 'The cow showing off a beaded bracelet',
  cowWai: 'The cow with its hooves joined in a wai',
}

export const HOME_PAGE_WORDS = { en: EN, th: TH }
