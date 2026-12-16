// The shape of the Places to pray section's data (data.ts). Types only.
import type { Both, Entry } from '../content.types.ts'

/** The countries, Thailand first, then the rest of Asia. */
export const COUNTRIES = ['thailand', 'myanmar', 'laos', 'cambodia', 'vietnam', 'malaysia', 'singapore', 'indonesia', 'china', 'hong-kong', 'taiwan', 'japan', 'korea', 'india', 'nepal', 'sri-lanka'] as const
export type Country = (typeof COUNTRIES)[number]

/** What people go to ask for. */
export const PRAY_WISHES = ['love', 'work', 'money', 'health', 'study', 'children', 'safety', 'luck'] as const
export type PrayWish = (typeof PRAY_WISHES)[number]

/** What kind of place it is. */
export type PlaceKind = 'buddhist-temple' | 'hindu-shrine' | 'chinese-shrine' | 'shinto-shrine' | 'spirit-shrine' | 'city-pillar'

/** One temple or shrine. */
export interface Place extends Entry {
  kind: PlaceKind
  country: Country
  /** The province, state or city, in both languages. */
  region: Both
  /** Where it is, for the map link. */
  at: { lat: number; lng: number }
  /** Who is worshipped there, in plain words. */
  deity?: Both
  askFor: PrayWish[]
  /** Why people go there for those things. */
  why: Both
  /** How to pray there, one step each. */
  howToPray: Both[]
  /** What people bring, and what they give back when a wish comes true. */
  offerings: Both[]
  /** Opening hours and anything else to check before going. */
  visitNote: Both
}
