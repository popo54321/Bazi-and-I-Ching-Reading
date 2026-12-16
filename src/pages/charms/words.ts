// The English words of the Charms page. The Thai is in words.th.ts.
import type { CharmsWords } from './words.types.ts'
import { TH } from './words.th.ts'

const EN: CharmsWords = {
  title: 'Charms',
  intro: 'Lucky stones and gems: what each is believed to bring, how to wear it and how to look after it. Then make your own lucky bracelet from the stones that suit you.',
  notice: 'For fun and for belief. No stone has been shown to change your luck or your health.',
  cowAlt: 'The cow showing off a beaded bracelet',
  stones: 'Stones',
  maker: 'Make a bracelet',
  forWhat: 'What for',
  colour: 'Colour',
  wish: { love: 'Love', money: 'Money', work: 'Work', health: 'Health', calm: 'Calm', protection: 'Protection', study: 'Study', luck: 'Luck' },
  colours: { pink: 'Pink', red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green', blue: 'Blue', purple: 'Purple', white: 'White', black: 'Black', brown: 'Brown', clear: 'Clear' },
  saidToHelp: 'What it is said to help with',
  whatItIs: 'What the stone is',
  howToWear: 'How to wear it',
  care: 'How to look after it',
  watchOut: 'Watch out for',
  makerIntro: 'Choose what the bracelet is for and the colours you like. The cow picks the stones that fit.',
  pickFirst: 'Choose a wish or a colour to see the stones.',
  fitStones: 'Stones that fit',
  noFit: 'No stone in the list fits that yet.',
  recipes: 'Ways to make one',
  beads: (n) => (n === 1 ? '1 bead' : `${n} beads`),
  steps: 'How to make it',
}

export const CHARMS_WORDS = { en: EN, th: TH }
