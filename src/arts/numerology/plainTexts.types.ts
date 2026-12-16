// The shapes of the words in plainTexts.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.

export interface PlainNumber {
  /** "a natural leader" */
  like: string
  /** Two or three everyday adjectives. */
  adj: string
  /** Life's main theme, said to "you". */
  who: string
  strengths: string
  watch: string
  tip: string
  /** As talents. */
  talent: string
  /** What you want deep down. */
  want: string
  /** How people first see you. */
  seen: string
  work: string
  money: string
  love: string
  /** What you need in love, as a noun phrase. */
  need: string
  care: string
}

export interface PlainPart {
  title: string
  plain: string[]
}

export interface PlainTables {
  p: Record<number, PlainNumber>
  /** One or two everyday words for each number's theme. */
  shortTheme: Record<number, string>
  year: Record<number, { gist: string; tip: string }>
  masterYear: Record<number, string>
  chapter: Record<number, string>
  lesson: Record<number, string>
  missing: Record<number, string>
  habit: Record<number, { noun: string; tip: string }>
  old: Record<number, string>
  balance: Record<number, string>
  month: Record<number, string>
  theme: Record<number, string>
}
