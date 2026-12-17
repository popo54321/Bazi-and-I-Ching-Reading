// The shape of the Charms section's data (data.ts) and of the bracelet maker's
// choices. Types only.
import type { Both, Entry } from '../content.types.ts'

/** A stone's colours, for the colour filter. */
export const STONE_COLOURS = ['pink', 'red', 'orange', 'yellow', 'green', 'blue', 'purple', 'white', 'black', 'brown', 'clear'] as const
export type StoneColour = (typeof STONE_COLOURS)[number]

/** What people wear a charm for. */
export const CHARM_WISHES = ['love', 'money', 'work', 'health', 'calm', 'protection', 'study', 'luck'] as const
export type CharmWish = (typeof CHARM_WISHES)[number]

/** One stone or gem. */
export interface Stone extends Entry {
  colours: StoneColour[]
  /** What it is said to help with, by belief, not by proof. */
  wishes: CharmWish[]
  /** The belief in plain words, and which tradition holds it. */
  saidToHelp: Both
  /** What the stone is, as a geologist would say it. */
  whatItIs?: Both
  /** How to wear it. */
  wear: Both[]
  /** How to look after it. */
  care: Both[]
  /** Anything to watch out for: fakes, dyes, fragile stones. */
  caution?: Both
}

/** A way to make a lucky bracelet or charm, from stones in the list. */
export interface CharmRecipe extends Entry {
  wish: CharmWish
  /** The stones, by Stone id, and how many beads of each. */
  stones: { stone: string; beads: number }[]
  steps: Both[]
}

/** What the bracelet maker asks: what the bracelet is for and the colours liked. */
export interface BraceletChoice {
  wish: CharmWish | null
  colours: StoneColour[]
}
