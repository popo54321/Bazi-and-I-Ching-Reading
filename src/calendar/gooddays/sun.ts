// Local midnight, sunrise and sunset of a calendar day at a place.
import { A } from '../../astro/ephemeris.ts'
import { localToUtc } from '../../chart/engine/time.ts'
import type { Place, YMD } from './types.ts'

const H = 3_600_000
export interface SunDay {
  midnight: number
  sunrise: number
  sunset: number
  nextSunrise: number
}

const cache = new Map<string, SunDay>()
export function sunDay(d: YMD, place: Place): SunDay {
  const key = `${place.latitude},${place.longitude},${place.timeZone},${d.year}-${d.month}-${d.day}`
  const hit = cache.get(key)
  if (hit) return hit
  const obs = new A.Observer(place.latitude, place.longitude, 0)
  const midnight = localToUtc({ ...d, hour: 0, minute: 0 }, place.timeZone)
  const ev = (dir: 1 | -1, from: number, fallback: number) => A.SearchRiseSet(A.Body.Sun, obs, dir, new Date(from), 1.5)?.date.getTime() ?? fallback
  const sunrise = ev(1, midnight, midnight + 6 * H)
  const sunset = ev(-1, sunrise, midnight + 18 * H)
  const nextSunrise = ev(1, sunset, midnight + 30 * H)
  const r = { midnight, sunrise, sunset, nextSunrise }
  cache.set(key, r)
  return r
}
