// The shape of the words in pageWords.ts and pageWords.th.ts, as a type only, so the two files
// need not import each other.

export interface LiuyaoPageWords {
  noHeads: string
  n1Head: string
  n2Heads: string
  n3Heads: string
  theSixLinesTop: string
  solidLine: string
  brokenLine: string
  copyTheCast: string
  pickADateAnd: string
  enterAllSixThrows: string
  threeCoinsAYes: string
  askOneQuestionThen: string
  thisIsTheI: string
  yourQuestionOptionalKept: string
  willIGetThis: string
  kindOfQuestion: string
  timeYouAsk: string
  now: string
  throwTheCoinsFor: string
  iThrewRealCoins: string
  holdThreeCoinsThink: string
  throw: (x: string | number) => string
  bottom: string
  top: string
  throw2: (x: string | number, x2: string | number, x3: string | number) => string
  noHeadsABroken: string
  readMyThrows: string
  howTheReadingWorks: string
  pastCastsInThis: string
  clearHistory: string
}
