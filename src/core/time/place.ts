// Places on the map and the waking hours the day-choosing pages use.

/** A place for sunrise and time-zone sums. */
export interface Place {
  name: string
  latitude: number
  longitude: number
  timeZone: string
}

/** The app's default place (Today, Good days, Export, the Vedic calendar). */
export const BANGKOK: Place = { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }

/** Waking hours, 07:00 to 21:00, in minutes after local midnight. */
export const WAKING = { from: 7 * 60, to: 21 * 60 } as const
