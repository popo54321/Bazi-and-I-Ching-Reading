// Shared pieces of the calendar export: the person, the place, the range and small text helpers.
import type { ChartResult } from '../../chart/engine/chart'
import type { Place } from '../../calendar/gooddays/types'
import type { Reading } from '../../reading/types'
import type { Home } from '../../systems/flyingstars/home'
import type { NameEntry } from '../../systems/numerology/names'
import { BANGKOK } from '../../systems/vedic/panchang'
import type { DayRef, YMD } from './range'
import { monthsOf } from './range'

export interface ExportPerson {
  id: string
  /** The name to show, or a plain label such as "Person 1". */
  name: string
  chart: ChartResult
  /** Numerology names kept for this person. */
  names?: NameEntry
  /** Feng shui homes kept for this person. */
  homes?: Home[]
}

export type PlaceChoice = 'birth' | 'bangkok'

export interface ExportCtx {
  person: ExportPerson
  place: Place
  /** True when the birth place was asked for but is unknown, so Bangkok is used. */
  placeFallback: boolean
  from: YMD
  to: YMD
  days: DayRef[]
  /** When the export was made: "now" for profile texts. */
  today: Date
}

/** The birth place of a chart, when it has coordinates. */
export function birthPlace(c: ChartResult): Place | null {
  const { latitude, longitude, timeZone, placeName } = c.input
  return latitude != null && longitude != null ? { name: placeName || 'birth place', latitude, longitude, timeZone } : null
}

export function pickPlace(c: ChartResult, choice: PlaceChoice): { place: Place; fallback: boolean } {
  if (choice === 'bangkok') return { place: BANGKOK, fallback: false }
  const p = birthPlace(c)
  return p ? { place: p, fallback: false } : { place: BANGKOK, fallback: true }
}

// ---------- Caching per chart (the export calls each art's chart builder once) ----------

const memo = new WeakMap<object, Map<string, unknown>>()
export function cached<T>(owner: object, key: string, make: () => T): T {
  let m = memo.get(owner)
  if (!m) memo.set(owner, (m = new Map()))
  if (!m.has(key)) m.set(key, make())
  return m.get(key) as T
}

/** Runs a month-at-a-time calendar builder over the range's months and keys its days by ISO date. */
export function byMonths<T>(ctx: Pick<ExportCtx, 'from' | 'to'>, month: (year: number, month: number) => T[], iso: (t: T) => string): Map<string, T> {
  const out = new Map<string, T>()
  for (const { year, month: m } of monthsOf(ctx.from, ctx.to)) for (const t of month(year, m)) out.set(iso(t), t)
  return out
}

// ---------- Text helpers ----------

/** 24-hour "HH:MM" of a moment in a time zone. */
export function hhmm(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(ms))
}
/** "YYYY-MM-DD" of a moment in a time zone. */
export function isoIn(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms))
}
/** "HH:MM", with the date in front when it falls on another day than `dayIso`. */
export function timeOn(ms: number, timeZone: string, dayIso: string): string {
  const d = isoIn(ms, timeZone)
  return d === dayIso ? hhmm(ms, timeZone) : `${d} ${hhmm(ms, timeZone)}`
}
export const dateTimeIn = (ms: number, timeZone: string) => `${isoIn(ms, timeZone)} ${hhmm(ms, timeZone)}`

/** UTC offset of a zone at a moment, as "UTC+07:00". */
export function offsetLabel(timeZone: string, ms: number): string {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'longOffset' }).formatToParts(new Date(ms))
  const v = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT'
  return v === 'GMT' ? 'UTC+00:00' : v.replace('GMT', 'UTC')
}

/** Joins a list, or gives a dash when it is empty, so every field keeps its place. */
export const list = (xs: (string | null | undefined | false)[], sep = ', ') => {
  const ys = xs.filter((x): x is string => !!x)
  return ys.length ? ys.join(sep) : '-'
}

/** Moves Markdown headings down so a pasted text sits under the export's own headings. */
/** Shift Markdown headings so the highest one sits at `top` (and none is higher). */
export function demote(text: string, top: number): string {
  const levels = [...text.matchAll(/^(#{1,6}) /gm)].map((m) => m[1].length)
  if (!levels.length) return text
  const by = Math.max(0, top - Math.min(...levels))
  return text.replace(/^(#{1,6}) /gm, (_, h: string) => `${'#'.repeat(Math.min(6, h.length + by))} `)
}

/** A Reading as plain Markdown: the headline, then each section with its paragraphs and points. */
export function readingText(r: Reading, level = 4): string {
  const h = '#'.repeat(level)
  const out = [`Headline: ${r.headline}`]
  for (const s of r.sections) {
    out.push('', `${h} ${s.title}${s.native ? ` ${s.native}` : ''}${s.tone ? ` (${s.tone})` : ''}`)
    for (const p of s.paragraphs) out.push('', p)
    if (s.bullets?.length) out.push('', ...s.bullets.map((b) => `- ${b}`))
  }
  return out.join('\n')
}

export const safe = <T,>(f: () => T): T | null => {
  try {
    return f()
  } catch {
    return null
  }
}
