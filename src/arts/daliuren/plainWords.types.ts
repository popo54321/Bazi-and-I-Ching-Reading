// The shapes of the words in plainWords.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { LrTone, Rel } from './daliuren.types.ts'

export interface LiurenView {
  title: string
  advice: Record<LrTone, string>
  storyTitle: string
  /** The three steps: start, middle, end. */
  stage: [string, string, string]
  /** One step: what its helper or trouble means and what it touches on. */
  step: (means: string, kin: string) => string
  empty: string
  pointsLead: string
  caution: string
  lessonsTitle: string
  lessonsNote: string
  lessonLabel: (n: number) => string
  rel: Record<Rel, string>
  details: string
}
