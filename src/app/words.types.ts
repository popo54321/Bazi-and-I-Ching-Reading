// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface AppWords {
  backToMap: string
  tagline: string
  /** The badge in the header of the test version only (HANDOVER "Test version (next)"). */
  testVersion: string
  loading: string
  entertainmentOnly: string
  allInBrowser: string
  atlas: string
  atlasNote: string
  aboutTheArts: string
  whereEachArtComes: string
  birthDetails: string
  birthDetailsNote: string
}
