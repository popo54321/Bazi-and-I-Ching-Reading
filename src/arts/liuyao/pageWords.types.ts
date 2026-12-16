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
  pickDateTime: string
  enterAllSixThrows: string
  threeCoinsAYes: string
  askOneQuestionThen: string
  najiaIntro: string
  yourQuestionOptionalKept: string
  questionExample: string
  kindOfQuestion: string
  timeYouAsk: string
  now: string
  throwForMe: string
  iThrewRealCoins: string
  holdThreeCoinsThink: string
  throw: (x: string | number) => string
  bottom: string
  top: string
  throwN: (x: string | number, x2: string | number, x3: string | number) => string
  noHeadsABroken: string
  readMyThrows: string
  howTheReadingWorks: string
  pastCasts: string
  clearHistory: string
}
