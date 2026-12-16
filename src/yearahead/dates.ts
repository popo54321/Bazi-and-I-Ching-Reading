// Dates for the Year ahead page, on Bangkok's calendar (UTC+7), where the app's places and
// the user live. Shared by yearAhead.ts and the arts' Year ahead readers (src/arts/*/yearAhead.ts).
import type { YMD } from '../calendar/gooddays/types.ts'
import { dateAtOffset } from '../core/time/index.ts'

/** The Bangkok calendar date of a moment. */
export const ymdOf = (ms: number): YMD => {
  const d = dateAtOffset(ms, 7)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

/** A Bangkok date at an hour (noon unless given), as a moment. */
export const msOf = (d: YMD, hour = 12) => Date.UTC(d.year, d.month - 1, d.day, hour - 7)
