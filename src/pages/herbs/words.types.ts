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
  goodFor: string
  howUsed: string
  whatStudiesSay: string
  takeCare: string
  pregnancy: string
  medicines: string
  allergies: string
  other: string
  /** A line under the safety notes: ask first. */
  askFirst: string
  inIt: string
  howToMake: string
  /** "Also called" before the names in other languages. */
  alsoCalled: string
}
