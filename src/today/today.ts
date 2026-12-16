// The maths behind the Today page: what day and minute it is at a place, and
// how every art's rated time slots add up across the day.
import type { ArtDay, SlotRating, TimeSlot, YMD } from '../calendar/gooddays/types'
import { tr, type Lang } from '../i18n/lang'

/** The calendar date, weekday and minute of the day at a time zone, for a moment in time. */
export function nowIn(timeZone: string, at: Date = new Date()): { date: YMD; iso: string; weekday: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at)
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const date = { year: get('year'), month: get('month'), day: get('day') }
  const iso = `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`
  const weekday = new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()
  return { date, iso, weekday, minute: get('hour') * 60 + get('minute') }
}

/** The slot a minute of the day falls in. */
export const slotAt = (slots: TimeSlot[] | undefined, minute: number): TimeSlot | undefined => slots?.find((s) => minute >= s.from && minute < s.to)

/** How many arts call a stretch good and poor: the least and most within it. */
export interface Tally {
  good: [number, number]
  poor: [number, number]
}

const range = ([lo, hi]: [number, number], to: string) => (lo === hi ? `${lo}` : `${lo} ${to} ${hi}`)

/** A stretch's count in words: "2 of 8 arts good, 3 poor". */
export const tallyLabel = (t: Tally, n: number, lang: Lang = 'en'): string =>
  tr(
    {
      en: `${range(t.good, 'to')} of ${n} arts good, ${range(t.poor, 'to')} poor`,
      th: `ดี ${range(t.good, 'ถึง')} จาก ${n} ศาสตร์ ไม่ดี ${range(t.poor, 'ถึง')}`,
    },
    lang,
  )

/**
 * Every art's slots laid over each other. The day is cut wherever any art's
 * slot changes, and each piece is rated by how many arts call it good less how
 * many call it poor: good when that is at least a third of the arts with
 * slots, poor when it is at most minus a third, fair between. Neighbouring
 * pieces with the same rating are joined into one stretch.
 */
export function combinedSlots(arts: ArtDay[], lang: Lang = 'en'): (TimeSlot & Tally)[] {
  const withSlots = arts.filter((a) => a.slots?.length)
  const n = withSlots.length
  if (!n) return []
  const cuts = new Set<number>([0, 1440])
  for (const a of withSlots) for (const s of a.slots!) cuts.add(Math.max(0, Math.min(1440, s.from))).add(Math.max(0, Math.min(1440, s.to)))
  const points = [...cuts].sort((x, y) => x - y)
  const out: (TimeSlot & Tally)[] = []
  for (let i = 0; i < points.length - 1; i++) {
    const from = points[i]
    const to = points[i + 1]
    if (to <= from) continue
    let good = 0
    let poor = 0
    for (const a of withSlots) {
      const r = slotAt(a.slots, from)?.rating
      if (r === 'good') good++
      else if (r === 'poor') poor++
    }
    const net = (good - poor) / n
    const rating: SlotRating = net >= 1 / 3 ? 'good' : net <= -1 / 3 ? 'poor' : 'fair'
    const last = out[out.length - 1]
    if (last && last.rating === rating) {
      last.to = to
      last.good = [Math.min(last.good[0], good), Math.max(last.good[1], good)]
      last.poor = [Math.min(last.poor[0], poor), Math.max(last.poor[1], poor)]
      continue
    }
    out.push({ from, to, rating, good: [good, good], poor: [poor, poor], label: '' })
  }
  for (const s of out) {
    s.label = tallyLabel(s, n, lang)
  }
  return out
}

/** The next good stretch that starts at or after a minute (the one running now counts). */
export function nextGood(slots: TimeSlot[], minute: number): TimeSlot | undefined {
  return slots.find((s) => s.rating === 'good' && s.to > minute)
}
