// The Places to pray page's filters and map link.
import type { Country, Place, PrayWish } from '../../sections/pray/types.ts'

/** The places that match the filters (null means any). */
export function filterPlaces(list: readonly Place[], country: Country | null, wish: PrayWish | null): Place[] {
  return list.filter((p) => (!country || p.country === country) && (!wish || p.askFor.includes(wish)))
}

/** A map search for the place's position, which opens in the phone's map app. */
export const mapLink = (p: Place): string => `https://www.google.com/maps/search/?api=1&query=${p.at.lat},${p.at.lng}`
