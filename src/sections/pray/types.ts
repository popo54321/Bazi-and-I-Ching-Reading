// The shape of the Places to pray section's data (data.ts). Types only.
import type { Both, Entry } from '../content.types.ts'

/** The countries, Thailand first, then South-East Asia, then East Asia, then South Asia. */
export const COUNTRIES = ['thailand', 'myanmar', 'laos', 'cambodia', 'vietnam', 'malaysia', 'singapore', 'indonesia', 'philippines', 'china', 'hong-kong', 'macau', 'taiwan', 'japan', 'korea', 'india', 'nepal', 'sri-lanka'] as const
export type Country = (typeof COUNTRIES)[number]

/**
 * What people go to ask for: the main way to browse the page. In the order of
 * the topic buttons. `luck` covers lottery and gambling luck, `protection`
 * warding off bad luck (แก้ชง, สะเดาะเคราะห์), `court` court cases, rivals and disputes,
 * `house` buying or selling a house or land, `visa` visas and moving abroad to
 * study or work, `charm` being liked and helped by others (เสน่ห์, เมตตามหานิยม).
 */
export const PRAY_WISHES = ['love', 'work', 'money', 'luck', 'study', 'health', 'children', 'safety', 'protection', 'court', 'house', 'visa', 'charm'] as const
export type PrayWish = (typeof PRAY_WISHES)[number]

/** What kind of place it is. */
export type PlaceKind = 'buddhist-temple' | 'hindu-shrine' | 'chinese-shrine' | 'shinto-shrine' | 'spirit-shrine' | 'city-pillar' | 'royal-shrine' | 'church'

/** One temple or shrine. */
export interface Place extends Entry {
  kind: PlaceKind
  country: Country
  /** The province, state or city, in both languages. */
  region: Both
  /**
   * Where it is, for the map link, only when the position was checked. Without it
   * the map link searches for the address, or else the English name and region.
   */
  at?: { lat: number; lng: number }
  /**
   * The street address as a source gives it, for the map link when there is no
   * checked position: closer than a search for the name.
   */
  address?: string
  /** Who is worshipped there, in plain words. */
  deity: Both
  /** What people ask for there, the main reason first. */
  askFor: PrayWish[]
  /** Why people go there for those things. */
  why: Both
  /** How to pray there, one step each. */
  howToPray: Both[]
  /** What people bring, and what they give back when a wish comes true. */
  offerings: Both[]
  /** What to wear and how to behave there. */
  etiquette: Both[]
  /** Opening hours and anything else to check before going. */
  visitNote: Both
}
