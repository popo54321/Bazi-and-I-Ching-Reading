// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.
import type { DayPlanet, Place, ThaiMeaning, Verdict } from '../../sections/names/check.ts'

export interface NamesWords {
  title: string
  intro: string
  notice: string
  cowAlt: string
  /** The three parts of the page. */
  parts: { name: string; phone: string; plate: string }
  birthDay: string
  /** The option that takes the birth day from the person chosen in the header. */
  fromPerson: (name: string, day: string) => string
  day: Record<DayPlanet, string>
  dayNote: string
  /** Each place in everyday words: a short name and what it stands for. */
  place: Record<Place, { name: string; means: string }>
  verdict: Record<Verdict, string>
  /** The 1–100 meanings, in this language. */
  total: Record<number, ThaiMeaning>
  /** The pair meanings, in this language. */
  pair: Record<string, { v: Verdict; text: string }>
  beyondList: string

  // The name check
  thaiName: string
  namePlaceholder: string
  typeAName: string
  noBad: (day: string) => string
  hasBad: (letters: string, day: string) => string
  firstGood: (ch: string, place: string) => string
  firstFine: (ch: string, place: string) => string
  firstBad: (ch: string) => string
  eachLetter: string
  nameNumber: string
  nameNumberIs: (n: number) => string
  skipped: (chars: string) => string
  yourLetters: (day: string) => string
  yourLettersNote: string
  vowels: string
  oNote: string
  howName: string
  howNameText: string[]

  // Phone and plate
  phoneLabel: string
  phonePlaceholder: string
  plateLabel: string
  platePlaceholder: string
  typeANumber: string
  typeAPlate: string
  notTen: string
  overall: Record<Verdict, string>
  sumTitle: string
  sumIs: (n: number) => string
  sumMethod: string
  pairsTitle: string
  pairsCount: (good: number, mixed: number, bad: number) => string
  pairsMethod: string
  digitTitle: string
  digitLettersTitle: string
  digitFound: (d: number, day: string) => string
  digitRoot: (d: number, day: string) => string
  digitClear: (d: number, day: string) => string
  goodDigits: (ds: string, day: string) => string
  digitMethod: string
  pickDay: string
  pickDayFirst: string
  plateDigits: string
  plateDigitsIs: (n: number) => string
  plateAll: string
  plateAllIs: (sum: string, n: number) => string
  plateMethod: string
  plateLettersBad: (letters: string, day: string) => string
  plateLettersClear: (day: string) => string
}
