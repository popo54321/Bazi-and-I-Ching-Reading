// Calendar files (.ics, the iCalendar format of RFC 5545) that a phone or computer
// calendar can open: good days and good times as events.
import type { ArtDay, TimeSlot, YMD } from './gooddays/types'
import { combinedSlots } from '../today/today'

export interface IcsEvent {
  /** Stable id, so opening the same file twice updates the event instead of adding a copy. */
  uid: string
  date: YMD
  /** Minutes after local midnight at `timeZone`. Leave both out for an all-day event. */
  from?: number
  to?: number
  timeZone: string
  title: string
  description?: string
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0')
const ymd = (d: YMD) => `${d.year}${pad(d.month)}${pad(d.day)}`

/** The day after a date. */
function nextDay(d: YMD): YMD {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + 1))
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }
}

/** The zone's offset from UTC in minutes at a moment. */
function offsetAt(timeZone: string, t: number): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t))
  const get = (k: string) => Number(parts.find((p) => p.type === k)?.value)
  return (Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - t) / 60_000
}

/** The moment (ms since 1970) of a local date and minute in a time zone. Minutes past 1440 run into the next day. */
export function zonedTime(d: YMD, minute: number, timeZone: string): number {
  const guess = Date.UTC(d.year, d.month - 1, d.day) + minute * 60_000
  // Two passes settle the offset even on the day the clocks change.
  const first = guess - offsetAt(timeZone, guess) * 60_000
  return guess - offsetAt(timeZone, first) * 60_000
}

const utcStamp = (t: number) => {
  const d = new Date(t)
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
}

/** Text escaped for an iCalendar value. */
export const icsText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Lines longer than 75 bytes are folded onto continuation lines that start with a space. */
export function fold(line: string): string {
  const bytes = new TextEncoder()
  const out: string[] = []
  let cur = ''
  let size = 0
  for (const ch of line) {
    const n = bytes.encode(ch).length
    if (size + n > (out.length ? 74 : 75)) {
      out.push(cur)
      cur = ''
      size = 0
    }
    cur += ch
    size += n
  }
  out.push(cur)
  return out.join('\r\n ')
}

/** A whole calendar file holding the events. `now` is the time stamp written into each event. */
export function toIcs(events: IcsEvent[], name: string, now: Date = new Date()): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Destiny Atlas//Good days//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsText(name)}`]
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.uid}`, `DTSTAMP:${utcStamp(now.getTime())}`)
    if (e.from === undefined || e.to === undefined) {
      lines.push(`DTSTART;VALUE=DATE:${ymd(e.date)}`, `DTEND;VALUE=DATE:${ymd(nextDay(e.date))}`, 'TRANSP:TRANSPARENT')
    } else {
      lines.push(`DTSTART:${utcStamp(zonedTime(e.date, e.from, e.timeZone))}`, `DTEND:${utcStamp(zonedTime(e.date, e.to, e.timeZone))}`)
    }
    lines.push(`SUMMARY:${icsText(e.title)}`)
    if (e.description) lines.push(`DESCRIPTION:${icsText(e.description)}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}

/** Saves the text as a file through the browser. */
export function downloadIcs(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const WAKE_FROM = 7 * 60
const WAKE_TO = 21 * 60

/** Good stretches cut to waking hours when asked, dropping any left shorter than 15 minutes. */
export function goodStretches(slots: TimeSlot[], waking: boolean): TimeSlot[] {
  return slots
    .filter((s) => s.rating === 'good')
    .map((s) => (waking ? { ...s, from: Math.max(s.from, WAKE_FROM), to: Math.min(s.to, WAKE_TO) } : s))
    .filter((s) => s.to - s.from >= 15)
}

/** The longest good stretch of a day: across the arts when there are several, or the one art's own. */
export function bestStretch(arts: ArtDay[], waking: boolean): TimeSlot | undefined {
  const slots = arts.length === 1 ? (arts[0].slots ?? []) : combinedSlots(arts)
  return goodStretches(slots, waking).sort((a, b) => b.to - b.from - (a.to - a.from) || a.from - b.from)[0]
}

export const hhmm = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`
