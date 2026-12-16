// The shape of the words in viewWords.ts and viewWords.th.ts, as a type only, so the two files
// need not import each other.

export interface SajuViewWords {
  koreanChartsRunRight: string
  atBirthTheRuling: (x: string | number, stem: string | number, role: string | number, day: string | number, term: string | number) => string
  profileReading: string
}
