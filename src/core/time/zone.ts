// Dates and clock times in a named time zone.
import { isoOf, type YMD } from './date.ts'

/** The calendar date, weekday and minute of the day at a time zone, for a moment in time. */
export function nowIn(timeZone: string, at: Date = new Date()): { date: YMD; iso: string; weekday: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const date = { year: get('year'), month: get('month'), day: get('day') }
  const weekday = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()
  return { date, iso: isoOf(date), weekday, minute: get('hour') * 60 + get('minute') }
}
