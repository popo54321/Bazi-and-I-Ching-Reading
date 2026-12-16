// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

/** The five planned sections (ROADMAP step 13, placeholders). */
export type PlannedId = 'dreams' | 'signs' | 'names' | 'house' | 'festivals'

export interface PlannedWords {
  planned: string
  notStarted: string
  willHold: string
  cowAlt: string
  /** Each planned section: its name, a line for the home tile and what it will hold. */
  sections: Record<PlannedId, { name: string; note: string; about: string }>
}
