// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface HomePageWords {
  /** The greeting, with the chosen person's name when there is one. */
  hello: (name: string) => string
  /** The heading over today's luck, with the person's name when there is one. */
  luckToday: (name: string) => string
  generalReading: string
  seeToday: string
  enterBirthDetails: string
  entertainmentOnly: string
  pickTopic: string
  byCulture: string
  /** A culture button's spoken label. */
  cultureReadings: (name: string) => string
  comingSoon: string
  soonNote: string
  herbs: string
  herbsNote: string
  charms: string
  charmsNote: string
  pray: string
  prayNote: string
  more: string
  cowHello: string
  cowHerbs: string
  cowBracelet: string
  cowWai: string
}
