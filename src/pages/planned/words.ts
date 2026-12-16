// The English words of the planned sections' pages and tiles. The Thai is in words.th.ts.
import type { PlannedWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: PlannedWords = {
  planned: 'Planned',
  notStarted: 'Planned, not started yet. This page only shows what is coming.',
  willHold: 'What it will hold',
  cowAlt: 'The cow, waving from a page still to be built',
  sections: {
    dreams: {
      name: 'Dream meanings',
      note: 'What a dream means, and its lucky numbers',
      about: 'Pick a dream from a list or type what you saw, and read what it means in the Thai, Chinese and Western traditions, side by side. Each tradition also gives the lucky numbers it links to that dream.',
    },
    signs: {
      name: 'Signs and everyday beliefs',
      note: 'Twitching eyes, a calling house lizard, and things not to do',
      about: 'What an eye twitching means, by which eye and the time of day; a house lizard calling; birds, black cats and other signs. Then the everyday dos and don’ts, such as no haircut on a Wednesday and no cutting nails at night, across several cultures.',
    },
    names: {
      name: 'Lucky names and numbers',
      note: 'Check a name, a phone number or a car plate',
      about: 'Check or choose a name, a phone number or a car number plate. Much of the working already exists in the numerology and Thai arts in the Destiny section, so this page will gather it in one place.',
    },
    house: {
      name: 'Home',
      note: 'A feng shui compass, moving day, and where to put things',
      about: 'A feng shui compass that uses the phone to read which way the house faces, good days to move in, where to put the bed, the front door and the shrine, and plants for the home.',
    },
    festivals: {
      name: 'Festivals and offerings',
      note: 'What to do and offer on each festival',
      about: 'What to do and what to offer at Songkran, Chinese New Year, Loy Krathong, the Hungry Ghost month and the days for remembering ancestors.',
    },
  },
}

export const PLANNED_WORDS = { en: EN, th: TH }
