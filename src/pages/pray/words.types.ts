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
  countries: Record<Country, string>
  wish: Record<PrayWish, string>
  kind: Record<PlaceKind, string>
  whoIsThere: string
  why: string
  howToPray: string
  offerings: string
  beforeYouGo: string
  map: string
}
