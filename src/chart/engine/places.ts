import type { Place as CorePlace } from '../../core/time/index.ts'

/** A place in the birth-place list: core's Place with its country. */
export interface Place extends CorePlace {
  country: string
}

/** Small built-in list so the page works offline and without a lookup. */
export const BUILT_IN_PLACES: Place[] = [
  { name: 'Bangkok', country: 'Thailand', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' },
  { name: 'Chiang Mai', country: 'Thailand', latitude: 18.79, longitude: 98.98, timeZone: 'Asia/Bangkok' },
  { name: 'Phuket', country: 'Thailand', latitude: 7.88, longitude: 98.39, timeZone: 'Asia/Bangkok' },
  { name: 'Khon Kaen', country: 'Thailand', latitude: 16.43, longitude: 102.83, timeZone: 'Asia/Bangkok' },
  { name: 'Hat Yai', country: 'Thailand', latitude: 7.01, longitude: 100.47, timeZone: 'Asia/Bangkok' },
  { name: 'Beijing', country: 'China', latitude: 39.9, longitude: 116.4, timeZone: 'Asia/Shanghai' },
  { name: 'Shanghai', country: 'China', latitude: 31.23, longitude: 121.47, timeZone: 'Asia/Shanghai' },
  { name: 'Guangzhou', country: 'China', latitude: 23.13, longitude: 113.26, timeZone: 'Asia/Shanghai' },
  { name: 'Shantou', country: 'China', latitude: 23.35, longitude: 116.68, timeZone: 'Asia/Shanghai' },
  { name: 'Hong Kong', country: 'Hong Kong', latitude: 22.32, longitude: 114.17, timeZone: 'Asia/Hong_Kong' },
  { name: 'Taipei', country: 'Taiwan', latitude: 25.03, longitude: 121.57, timeZone: 'Asia/Taipei' },
  { name: 'Singapore', country: 'Singapore', latitude: 1.35, longitude: 103.82, timeZone: 'Asia/Singapore' },
  { name: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.14, longitude: 101.69, timeZone: 'Asia/Kuala_Lumpur' },
  { name: 'Ho Chi Minh City', country: 'Vietnam', latitude: 10.82, longitude: 106.63, timeZone: 'Asia/Ho_Chi_Minh' },
  { name: 'Vientiane', country: 'Laos', latitude: 17.97, longitude: 102.63, timeZone: 'Asia/Vientiane' },
  { name: 'Tokyo', country: 'Japan', latitude: 35.68, longitude: 139.69, timeZone: 'Asia/Tokyo' },
  { name: 'Seoul', country: 'South Korea', latitude: 37.57, longitude: 126.98, timeZone: 'Asia/Seoul' },
  { name: 'London', country: 'United Kingdom', latitude: 51.51, longitude: -0.13, timeZone: 'Europe/London' },
  { name: 'New York', country: 'United States', latitude: 40.71, longitude: -74.01, timeZone: 'America/New_York' },
  { name: 'San Francisco', country: 'United States', latitude: 37.77, longitude: -122.42, timeZone: 'America/Los_Angeles' },
  { name: 'Sydney', country: 'Australia', latitude: -33.87, longitude: 151.21, timeZone: 'Australia/Sydney' },
]

/**
 * Look a place up with the free Open-Meteo geocoding service (no key, returns the time zone).
 * Falls back to the built-in list if the request fails.
 */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim()
  if (q.length < 2) return []
  const local = BUILT_IN_PLACES.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&format=json&name=${encodeURIComponent(q)}`
    const res = await fetch(url, { signal })
    if (!res.ok) return local
    const data = (await res.json()) as {
      results?: { name: string; country?: string; admin1?: string; latitude: number; longitude: number; timezone?: string }[]
    }
    const remote: Place[] = (data.results ?? [])
      .filter((r) => r.timezone)
      .map((r) => ({
        name: r.admin1 && r.admin1 !== r.name ? `${r.name}, ${r.admin1}` : r.name,
        country: r.country ?? '',
        latitude: r.latitude,
        longitude: r.longitude,
        timeZone: r.timezone!,
      }))
    return remote.length ? remote : local
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    return local
  }
}
