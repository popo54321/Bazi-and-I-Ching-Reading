// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

/** The planned sections (ROADMAP step 13, placeholders). Dream meanings (J4) and festivals (J8) left on 17 December 2026. */
export type PlannedId = 'signs' | 'names' | 'house'

export interface PlannedWords {
  planned: string
  notStarted: string
  willHold: string
  cowAlt: string
  /** Each planned section: its name, a line for the home tile and what it will hold. */
  sections: Record<PlannedId, { name: string; note: string; about: string }>
}
