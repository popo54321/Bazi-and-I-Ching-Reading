// The English words of the Readings pages. The Thai is in words.th.ts.
import type { ReadingsPageWords } from './words.types.ts'
import { TH } from './words.th.ts'

export type { ReadingsPageWords } from './words.types.ts'

export const EN: ReadingsPageWords = {
  chooseATradition: 'Choose a tradition',
  theArtsAreGrouped: 'The arts are grouped by where they came from: the East Asian family (China, Korea, Japan), the Indian and Thai family, and the West. Arts of one tradition share their roots and often read the same thing in different ways, so each family opens on one page with a summary of where they agree.',
  readTheArtsTogether: (name) => `Read the ${name} arts together`,
  read: (name) => `Read ${name}`,
  origin: 'Origin',
  howItWorks: 'How it works',
  goodAt: 'Good at',
  limits: 'Limits',
  needs: 'Needs',
  readWith: (name) => `Read with ${name}`,
  comingSoon: 'Coming soon',
  agree: 'Agree',
  differ: 'Differ',
  note: 'Note',
  atAGlance: 'At a glance',
  readTogether: 'Read together',
  theHeadlineResultsWith: 'The headline results, with links to the other traditions where they read the same thing.',
  theHeadlineResultsOf: (name) => `The headline results of each ${name} art side by side, and where they agree or differ.`,
  acrossTraditions: 'Across traditions',
  whereTheyMeet: 'Where they meet',
  tradition: (name) => `${name} tradition`,
  openTheIChing: 'Open the I Ching tab',
  arts: (name) => `${name} arts`,
  show: 'Show:',
  all: 'All',
  readTogether2: 'Read together',
  hide: 'Hide',
  show2: 'Show',
  editDetails: 'edit details',
  allSystems: 'All systems',
  luckyColoursAndNumbers: 'Lucky colours and numbers',
  lifePeriods: 'Life periods',
  fixTheBirthDetails: 'Fix the birth details',
  luckyColoursAndNumbers2: 'Lucky colours and numbers for this person, art by art. Each art uses its own tradition, so they can differ; arts with no such tradition (Zi Wei, Flying Stars and the fortune-telling arts) are left out.',
  show3: 'Show:',
  all2: 'All',
}

export const READINGS_PAGE_WORDS = { en: EN, th: TH }
