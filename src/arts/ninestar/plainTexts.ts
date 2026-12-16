// Everyday-English texts for the Nine Star Ki reading's plain mode: no Japanese terms, no jargon.
import type { Palace, Star } from './ninestar.ts'

/** What a year or month feels like when your sign sits in each part of the square. */
export const PERIOD_PLAIN: Record<Palace, { short: string; text: string }> = {
  C: { short: 'a turning point', text: 'Big new ventures are risky now, so finish what you have started and look inward.' },
  NW: { short: 'a busy, productive time', text: 'Work grows and people above you notice your effort. Push ahead, but watch for overwork.' },
  W: { short: 'a time of harvest and enjoyment', text: 'Money and fun flow more easily and romance is likely. Enjoy it, but keep spending in check.' },
  NE: { short: 'a time of change', text: 'Jobs, homes or plans may shift as old things end. Treat it as a reset rather than holding on.' },
  S: { short: 'a time in the spotlight', text: 'You are more visible, for good and bad, and hidden things come out. Stay honest and steer clear of quarrels.' },
  N: { short: 'a quiet, low-energy time', text: 'Progress is slow, so rest, study and plan. It is good for quiet romance and inner work.' },
  SW: { short: 'a time for groundwork', text: 'Results come slowly, so lay foundations and work steadily. It is good for health routines and family.' },
  E: { short: 'a time of new starts', text: 'Energy rises and your voice is heard. Act on your ideas, but think before you speak.' },
  SE: { short: 'a time of growth and connection', text: 'Deals, travel and partnerships are favoured, and your good name spreads. Say yes to the right invitations.' },
}

export const NUMBER_WORD: Record<Star, string> = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' }

export const MONTH_FULL: Record<string, string> = {
  Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June',
  Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December',
}

/** "the north-west side of your home", or "the middle of your home" for the centre. */
export const homeSpot = (dir: string) => (dir === 'centre' ? 'the middle of your home' : `the ${dir} side of your home`)
