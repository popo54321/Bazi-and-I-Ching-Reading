// The Festivals page's list: the festivals of a year in date order, the next one
// coming up, and the date labels. No React, so the tests can call it directly.
import { festivalDate, type FestivalDate } from '../../sections/festivals/dates.ts'
import type { Culture, Festival } from '../../sections/festivals/types.ts'
import { addDays, isoOf, type YMD } from '../../core/time/date.ts'

export interface Dated {
  f: Festival
  date: FestivalDate
}

/** The festivals that have a day in `year`, of one tradition or all (null), in date order. */
export function festivalsOf(list: readonly Festival[], year: number, culture: Culture | null): Dated[] {
  return list
    .filter((f) => !culture || f.culture === culture)
    .map((f) => ({ f, date: festivalDate(f.id, year) }))
    .filter((x): x is Dated => x.date !== null)
    .sort((a, b) => isoOf(a.date.start).localeCompare(isoOf(b.date.start)) || list.indexOf(a.f) - list.indexOf(b.f))
}

const dayNumber = (d: YMD) => Date.UTC(d.year, d.month - 1, d.day) / 86_400_000

/** Days from `from` to `to` (negative if `to` is earlier). */
export const daysBetween = (from: YMD, to: YMD) => dayNumber(to) - dayNumber(from)

/** The last day of a festival. */
export const lastDay = (d: FestivalDate): YMD => d.end ?? d.start

/** True when the festival's last day is before `today`. */
export const isOver = (d: FestivalDate, today: YMD) => daysBetween(today, lastDay(d)) < 0

/**
 * The festival on now or coming up next, looking into next year if this year's are all over,
 * with how many days until it starts (0 while it is on).
 */
export function nextFestival(list: readonly Festival[], today: YMD, culture: Culture | null): { f: Festival; days: number } | null {
  for (const year of [today.year, today.year + 1]) {
    const next = festivalsOf(list, year, culture).find((x) => !isOver(x.date, today))
    if (next) return { f: next.f, days: Math.max(0, daysBetween(today, next.date.start)) }
  }
  return null
}

/** Words for a date label. */
export interface DateWords {
  weekdays: readonly string[]
  months: readonly string[]
}

const weekday = (d: YMD) => new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay()

/** "Sat 14 February" or "14–16 April", with the year when asked. Thai keeps the same order. */
export function dateLabel(d: FestivalDate, w: DateWords, withYear = false): string {
  const one = (x: YMD) => `${w.weekdays[weekday(x)]} ${x.day} ${w.months[x.month - 1]}`
  const y = (x: YMD) => (withYear ? ` ${x.year}` : '')
  const end = d.end
  if (!end || isoOf(end) === isoOf(d.start)) return `${one(d.start)}${y(d.start)}`
  if (end.year !== d.start.year) return `${one(d.start)} ${d.start.year} – ${one(end)} ${end.year}`
  return `${one(d.start)} – ${one(end)}${y(end)}`
}

/** The first day a Good days link searches, as "2027-01-20". */
export const goodDaysFrom = (d: FestivalDate, offset: number) => isoOf(addDays(d.start, offset))
