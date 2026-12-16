// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.
import type { HerbRegion, HerbUse, PlantPart } from '../../sections/herbs/types.ts'

export interface HerbsWords {
  title: string
  intro: string
  notice: string
  cowAlt: string
  herbs: string
  remedies: string
  where: string
  forWhat: string
  region: Record<HerbRegion, string>
  use: Record<HerbUse, string>
  part: Record<PlantPart, string>
  partsUsed: string
  /** The heading of what tradition uses a herb for, and the note that this is belief, not proof. */
  goodFor: string
  beliefNote: string
  /** The heading of what a remedy is for. */
  remedyFor: string
  howUsed: string
  whatStudiesSay: string
  /** The heading of a herb's folk beliefs, and the note that they are beliefs. */
  folkBeliefs: string
  loreNote: string
  /** The search box over the herbs and remedies. */
  search: string
  searchHint: string
  takeCare: string
  pregnancy: string
  medicines: string
  allergies: string
  other: string
  inIt: string
  howToMake: string
  /** "Also called" before the names in other languages. */
  alsoCalled: string
}
