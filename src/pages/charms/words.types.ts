// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.
import type { CharmWish, StoneColour } from '../../sections/charms/types.ts'

export interface CharmsWords {
  title: string
  intro: string
  notice: string
  cowAlt: string
  stones: string
  maker: string
  forWhat: string
  colour: string
  wish: Record<CharmWish, string>
  colours: Record<StoneColour, string>
  saidToHelp: string
  whatItIs: string
  howToWear: string
  care: string
  watchOut: string
  makerIntro: string
  pickFirst: string
  fitStones: string
  noFit: string
  recipes: string
  beads: (n: number) => string
  steps: string
}
