// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

/** The planned sections (ROADMAP step 13, placeholders). Lucky names and numbers became a real section on 17 December 2026 (J6). */
export type PlannedId = 'dreams' | 'signs' | 'house' | 'festivals'

export interface PlannedWords {
  planned: string
  notStarted: string
  willHold: string
  cowAlt: string
  /** Each planned section: its name, a line for the home tile and what it will hold. */
  sections: Record<PlannedId, { name: string; note: string; about: string }>
}
