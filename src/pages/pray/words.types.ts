// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.
import type { Country, PlaceKind, PrayWish } from '../../sections/pray/types.ts'

export interface PrayWords {
  title: string
  intro: string
  notice: string
  cowAlt: string
  country: string
  askFor: string
  /** The heading over the topic buttons. */
  topicsTitle: string
  /** One line under each topic: what it covers, in everyday words. */
  wishNote: Record<PrayWish, string>
  /** "12 places" on a topic button. */
  places: (n: number) => string
  /** The line over a topic's list. */
  shownFor: (n: number, wish: string) => string
  countries: Record<Country, string>
  wish: Record<PrayWish, string>
  kind: Record<PlaceKind, string>
  whoIsThere: string
  why: string
  howToPray: string
  offerings: string
  etiquette: string
  alsoCalled: string
  /** Under "what people ask for": these are beliefs, nothing is promised. */
  beliefNote: string
  beforeYouGo: string
  map: string
}
