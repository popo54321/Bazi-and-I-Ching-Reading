// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.
import type { MansionStar } from '../../sections/house/directions.ts'
import type { HouseTopic, HouseTradition } from '../../sections/house/types.ts'

export interface HouseWords {
  title: string
  intro: string
  notice: string
  cowAlt: string
  tradition: string
  topic: string
  traditions: Record<HouseTradition, string>
  topics: Record<HouseTopic, string>
  // One tip's page
  belief: string
  doThis: string
  avoid: string
  sense: string
  goodDay: string
  beliefNote: string
  // Your good directions
  dirTitle: string
  /** What the card is, in everyday words, with the art's name last. */
  dirIntro: string
  /** Whose directions these are. */
  dirFor: (name: string, year: number, male: boolean) => string
  dirGood: string
  dirBad: string
  /** What to use each direction for in the home. */
  dirUse: Record<MansionStar, string>
  dirNoChart: string
  dirAddDetails: string
  /** How to find which way the house faces, until the compass is built. */
  dirHowToFace: string
  houseChart: string
  houseChartNote: string
  // Moving day
  movingTitle: string
  movingText: string
  movingButton: string
}
