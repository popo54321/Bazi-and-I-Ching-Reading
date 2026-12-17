// The Places to pray page's filters, the countries to offer, and the map link.
import { COUNTRIES, PRAY_WISHES, type Country, type Place, type PrayWish } from '../../sections/pray/types.ts'

/**
 * The places that match the filters (null means any). With a wish chosen, the
 * places where it is the main reason come first; otherwise the list keeps its order.
 */
export function filterPlaces(list: readonly Place[], country: Country | null, wish: PrayWish | null): Place[] {
  const found = list.filter((p) => (!country || p.country === country) && (!wish || p.askFor.includes(wish)))
  if (!wish) return found
  const rank = (p: Place) => Math.min(p.askFor.indexOf(wish), 2)
  return found.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map((x) => x.p)
}

/** How many places there are for each wish, within a country if one is chosen. */
export function wishCounts(list: readonly Place[], country: Country | null): Record<PrayWish, number> {
  const out = Object.fromEntries(PRAY_WISHES.map((w) => [w, 0])) as Record<PrayWish, number>
  for (const p of list) if (!country || p.country === country) for (const w of p.askFor) out[w]++
  return out
}

/**
 * A map search for the place, which opens in the phone's map app: its position if
 * checked, else its name with its street address, else its name and region.
 */
export const mapLink = (p: Place): string =>
  `https://www.google.com/maps/search/?api=1&query=${p.at ? `${p.at.lat},${p.at.lng}` : encodeURIComponent(`${p.names.en}, ${p.address ?? p.region.en}`)}`

/** The countries that have at least one place, in the order of COUNTRIES, for the country filter. */
export function placeCountries(list: readonly Place[]): Country[] {
  return COUNTRIES.filter((c) => list.some((p) => p.country === c))
}
