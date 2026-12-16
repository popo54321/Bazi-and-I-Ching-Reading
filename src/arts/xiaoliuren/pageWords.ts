// The English words of the 小六壬 page. The Thai is in pageWords.th.ts.
import type { XiaoliurenPageWords } from './pageWords.types.ts'
import { TH } from './pageWords.th.ts'

export type { XiaoliurenPageWords } from './pageWords.types.ts'

export const EN: XiaoliurenPageWords = {
  countedTo: (name) => `Counted to ${name}`,
  theOldVerseAs: 'The old verse, as commonly printed (the wording varies a little between books):',
  copyTheAnswer: 'Copy the answer',
  pickADateAnd: 'Pick a date and time.',
  enterThreeWholeNumbers: 'Enter three whole numbers above 0.',
  fingerCountingAQuick: 'Finger counting: a quick answer',
  aQuickAnswerCounted: 'A quick answer counted on the fingers. Six places on the hand each give an answer, and the lunar month, day and hour decide where the count stops.',
  traditionCreditsItTo: 'Tradition credits it to Li Chunfeng 李淳風 of the Tang dynasty. It is also called 馬前課, “the reading before the horse”, because it can be done in the saddle.',
  yourQuestionOptionalNot: 'Your question (optional, not saved)',
  willTheParcelArrive: 'Will the parcel arrive this week?',
  kindOfQuestion: 'Kind of question',
  countBy: 'Count by:',
  theTimeYouAsk: 'the time you ask',
  threeNumbers: 'three numbers',
  timeYouAsk: 'Time you ask',
  now: 'now',
  number: (x) => `${x} number`,
  theFirstLunarMonth: 'The first lunar month starts at Great Peace (大安). Count on to the month, then count the lunar day starting from that place, then the two-hour period (the Rat hour 子 is 1, the Ox hour 丑 is 2 and so on).',
  threeNumbersThatCome: 'Three numbers that come to mind stand in for the month, the day and the hour, and are counted the same way.',
  count: 'Count',
}

export const XIAOLIUREN_PAGE_WORDS = { en: EN, th: TH }
