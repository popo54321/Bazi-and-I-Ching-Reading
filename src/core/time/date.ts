// Calendar dates and fixed-offset clock sums shared across the app.
// No imports, so the plain-Node calendar script (scripts/calendar.ts) can load it.

/** A calendar date: month 1 to 12, day 1 to 31. */
export type YMD = { year: number; month: number; day: number }

export const HOUR_MS = 3_600_000

export const pad2 = (n: number) => String(n).padStart(2, '0')

/** "2026-12-05". The year is not padded. */
export const isoOf = (d: YMD) => `${d.year}-${pad2(d.month)}-${pad2(d.day)}`

/** Midnight UTC of a date plus some days. setUTCFullYear keeps years 0 to 99 as they are, where Date.UTC would add 1900. */
const utcDate = (year: number, monthIndex: number, day: number): Date => {
  const t = new Date(0)
  t.setUTCFullYear(year, monthIndex, day)
  return t
}

/** Days in a month (month 1 to 12). */
export const daysInMonth = (year: number, month: number): number => utcDate(year, month, 0).getUTCDate()

/** The date some days later (or earlier, for a negative count). */
export const addDays = (d: YMD, n: number): YMD => {
  const t = utcDate(d.year, d.month - 1, d.day + n)
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }
}

/**
 * A moment moved to a fixed UTC offset, to read with the getUTC… methods: +7 for Thai dates,
 * +8 for Chinese almanac dates, +9 for Japanese ones.
 */
export const dateAtOffset = (ms: number, hours: number): Date => new Date(ms + hours * HOUR_MS)

/** "07:05" from minutes after midnight. No wrap past 24 hours and no rounding. */
export const hhmm = (minutes: number) => `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`
