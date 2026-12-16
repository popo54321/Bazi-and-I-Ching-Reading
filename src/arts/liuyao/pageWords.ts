// The English words of the 六爻 page. The Thai is in pageWords.th.ts.
import type { LiuyaoPageWords } from './pageWords.types.ts'
import { TH } from './pageWords.th.ts'

export type { LiuyaoPageWords } from './pageWords.types.ts'

export const EN: LiuyaoPageWords = {
  noHeads: 'no heads',
  n1Head: '1 head',
  n2Heads: '2 heads',
  n3Heads: '3 heads',
  theSixLinesTop: 'The six lines, top first',
  solidLine: 'solid line',
  brokenLine: 'broken line',
  copyTheCast: 'Copy the cast',
  pickADateAnd: 'Pick a date and time.',
  enterAllSixThrows: 'Enter all six throws, or let the app throw.',
  threeCoinsAYes: 'Three coins: a yes-or-no leaning for one question',
  askOneQuestionThen: 'Ask one question, then throw three coins six times, or let the app throw them. The six throws make six lines, and the app reads the line that stands for your question to see whether things lean your way.',
  thisIsTheI: 'This is the I Ching read by the 納甲 method, the way Chinese diviners have read it since the Han dynasty.',
  yourQuestionOptionalKept: 'Your question (optional, kept only in this browser)',
  willIGetThis: 'Will I get this job?',
  kindOfQuestion: 'Kind of question',
  timeYouAsk: 'Time you ask',
  now: 'now',
  throwTheCoinsFor: 'Throw the coins for me',
  iThrewRealCoins: 'I threw real coins',
  holdThreeCoinsThink: 'Hold three coins, think of the question and throw them six times. The first throw is the bottom line. Heads count 3 and tails 2 (some teachers count the other way; pick one way and keep to it). Tap how many came up heads each time.',
  throw: (x) => `Throw ${x}`,
  bottom: ' (bottom)',
  top: ' (top)',
  throw2: (x, x2) => `Throw ${x}: ${x2}`,
  noHeadsABroken: 'No heads: a broken line that is changing (×) · 1 head: a solid line · 2 heads: a broken line · 3 heads: a solid line that is changing (○)',
  readMyThrows: 'Read my throws',
  howTheReadingWorks: 'How the reading works',
  pastCastsInThis: 'Past casts in this browser',
  clearHistory: 'Clear history',
}

export const LIUYAO_PAGE_WORDS = { en: EN, th: TH }
