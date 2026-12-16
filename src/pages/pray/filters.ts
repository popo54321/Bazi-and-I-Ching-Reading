// The Places to pray page's filters, the countries to offer, and the map link.
import { COUNTRIES, type Country, type Place, type PrayWish } from '../../sections/pray/types.ts'

/** The places that match the filters (null means any). */
export function filterPlaces(list: readonly Place[], country: Country | null, wish: PrayWish | null): Place[] {
  return list.filter((p) => (!country || p.country === country) && (!wish || p.askFor.includes(wish)))
}

/** A map search for the place's position, which opens in the phone's map app. */
export const mapLink = (p: Place): string => `https://www.google.com/maps/search/?api=1&query=${p.at.lat},${p.at.lng}`

/** The countries that have at least one place, in the order of COUNTRIES, for the country filter. */
export function placeCountries(list: readonly Place[]): Country[] {
  return COUNTRIES.filter((c) => list.some((p) => p.country === c))
}
