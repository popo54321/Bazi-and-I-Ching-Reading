// The English words of the 大六壬 page. The Thai is in pageWords.th.ts.
import type { DaliurenPageWords } from './pageWords.types.ts'
import { TH } from './pageWords.th.ts'

export type { DaliurenPageWords } from './pageWords.types.ts'

export const EN: DaliurenPageWords = {
  heavenPlateOverEarth: 'Heaven plate over earth plate',
  eachSquareShowsThe: 'Each square shows the general on top, the heaven branch in the middle and the earth branch below it. Highlighted squares hold the three transmissions (三傳). The four lessons above run left to right from lesson 1; the manuals write them right to left.',
  copyTheBoard: 'Copy the board',
  pickADateAnd: 'Pick a date and time.',
  greatSixRenHow: 'Great Six Ren: how a matter will start, turn and end',
  askAboutOneMatter: 'Ask about one matter. From the moment you ask, the app sets up the board and reads three steps: how the matter starts, how it turns and how it ends, with a leaning for the whole.',
  oneOfTheThree: 'One of the three great Chinese oracles (三式), with 太乙 and 奇門遁甲.',
  yourQuestionOptionalNot: 'Your question (optional, not saved)',
  howWillTheMeeting: 'How will the meeting go?',
  timeYouAsk: 'Time you ask',
  now: 'now',
  setUpTheBoard: 'Set up the board',
  howTheBoardIs: 'How the board is set',
  inShortTheTime: 'In short: the time you ask turns one ring of the twelve animal signs over another. Four pairs are drawn from the day, and the three steps are picked from them by fixed rules. The rest is for readers who know the art.',
}

export const DALIUREN_PAGE_WORDS = { en: EN, th: TH }
