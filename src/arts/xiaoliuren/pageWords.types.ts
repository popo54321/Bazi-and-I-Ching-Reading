// The shape of the words in pageWords.ts and pageWords.th.ts, as a type only, so the two files
// need not import each other.

export interface XiaoliurenPageWords {
  countedTo: (name: string | number) => string
  theOldVerseAs: string
  copyTheAnswer: string
  pickADateAnd: string
  enterThreeWholeNumbers: string
  fingerCountingAQuick: string
  aQuickAnswerCounted: string
  traditionCreditsItTo: string
  yourQuestionOptionalNot: string
  willTheParcelArrive: string
  kindOfQuestion: string
  countBy: string
  theTimeYouAsk: string
  threeNumbers: string
  timeYouAsk: string
  now: string
  number: (x: string | number, x2: string | number) => string
  theFirstLunarMonth: string
  threeNumbersThatCome: string
  count: string
}
