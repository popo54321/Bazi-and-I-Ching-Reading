// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface LearnPageWords {
  sections: string
  onThisPage: string
  wordsToKnow: string
  furtherReading: string
  aboutTheArts: string
  whereEachArtComes: string
  arts: string
  next: string
}
