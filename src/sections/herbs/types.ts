// The shape of the Herbs and remedies section's data (data.ts). Types only.
import type { Both, Entry } from '../content.types.ts'

/** Where a herb is used as a remedy. Thailand comes first, then East to West. */
export const HERB_REGIONS = ['thailand', 'china', 'japan-korea', 'india', 'southeast-asia', 'middle-east', 'europe', 'americas', 'africa'] as const
export type HerbRegion = (typeof HERB_REGIONS)[number]

/** What people take a herb or remedy for, in everyday terms. */
export const HERB_USES = ['digestion', 'colds', 'sleep', 'calm', 'pain', 'skin', 'heart', 'urinary', 'energy', 'women', 'cooking'] as const
export type HerbUse = (typeof HERB_USES)[number]

/** The part of the plant that is used. */
export type PlantPart = 'root' | 'rhizome' | 'bulb' | 'leaf' | 'flower' | 'seed' | 'fruit' | 'bark' | 'stem' | 'whole'

/** Who should take care: the three groups Po asked for, and anything else. */
export interface Safety {
  pregnancy?: Both
  medicines?: Both
  allergies?: Both
  other?: Both
}

/** One herb or plant. */
export interface Herb extends Entry {
  /** The scientific name, as botanists write it: Curcuma longa. */
  latin: string
  regions: HerbRegion[]
  parts: PlantPart[]
  /** What tradition uses it for, each in plain words. Belief, not proof: what studies show goes in `known`. */
  goodFor: { use: HerbUse; text: Both }[]
  /** How it is taken or used: as a tea, in food, on the skin. */
  howUsed: Both[]
  /** What studies in people have found, said plainly, including when there is little or no good evidence. */
  known: Both
  /** Every herb has safety notes, even if only "safe in food amounts". */
  safety: Safety
  /**
   * Folk and magical beliefs about the plant (rowan over the door, yarrow under
   * the pillow), each written as belief: "In English folklore…". Kept apart from
   * goodFor (what it is taken for) and known (what studies show). Only beliefs a
   * named source records.
   */
  lore?: Both[]
}

/** One traditional remedy made from herbs in the list. */
export interface Remedy extends Entry {
  /** The tradition it comes from. */
  region: HerbRegion
  /** The herbs in it, by Herb id, with the amount. */
  herbs: { herb: string; amount?: Both }[]
  /** Anything else in it that is not a herb in the list: water, honey, salt. */
  others?: { name: Both; amount?: Both }[]
  uses: HerbUse[]
  /** What it is for, in plain words. */
  whatFor: Both
  /** How to make it, one step each. */
  steps: Both[]
  safety: Safety
}
