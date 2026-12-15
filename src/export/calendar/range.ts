// Date ranges for the calendar export: presets, a custom from/to, and the days in between.
export type YMD = { year: number; month: number; day: number }

export interface DayRef extends YMD {
  iso: string
  /** 0 Sunday … 6 Saturday. */
  weekday: number
}

/** Longest range the export allows, in days (a leap year). */
export const MAX_DAYS = 366

export const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const pad2 = (n: number) => String(n).padStart(2, '0')
export const isoOf = (d: YMD) => `${d.year}-${pad2(d.month)}-${pad2(d.day)}`
const dayNum = (d: YMD) => Math.floor(Date.UTC(d.year, d.month - 1, d.day) / 86_400_000)
const fromNum = (n: number): YMD => {
  const t = new Date(n * 86_400_000)
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }
}

export function parseIso(s: string): YMD | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim())
  if (!m) return null
  const d = { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) }
  return isoOf(fromNum(dayNum(d))) === s.trim() ? d : null
}

export const addDays = (d: YMD, n: number): YMD => fromNum(dayNum(d) + n)
/** Days from `from` to `to`, both included (0 or less when `to` is before `from`). */
export const spanDays = (from: YMD, to: YMD) => dayNum(to) - dayNum(from) + 1

export function daysBetween(from: YMD, to: YMD): DayRef[] {
  const out: DayRef[] = []
  for (let n = dayNum(from); n <= dayNum(to); n++) {
    const d = fromNum(n)
    out.push({ ...d, iso: isoOf(d), weekday: new Date(n * 86_400_000).getUTCDay() })
  }
  return out
}

/** The calendar months (year, month) that a range touches, in order. */
export function monthsOf(from: YMD, to: YMD): { year: number; month: number }[] {
  const out: { year: number; month: number }[] = []
  let y = from.year
  let m = from.month
  while (y < to.year || (y === to.year && m <= to.month)) {
    out.push({ year: y, month: m })
    m++
    if (m > 12) {
      m = 1
      y++
    }
  }
  return out
}

export type PresetId = 'today' | 'week' | 'month' | 'next30' | 'next3m' | 'year' | 'next12m'

export const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'next30', label: 'Next 30 days' },
  { id: 'next3m', label: 'Next 3 months' },
  { id: 'year', label: 'This year' },
  { id: 'next12m', label: 'Next 12 months' },
]

/** The range of a preset, counted from `today`. Weeks run Monday to Sunday. */
export function presetRange(id: PresetId, today: YMD): { from: YMD; to: YMD } {
  const wd = new Date(Date.UTC(today.year, today.month - 1, today.day)).getUTCDay()
  switch (id) {
    case 'today':
      return { from: today, to: today }
    case 'week': {
      const from = addDays(today, -((wd + 6) % 7))
      return { from, to: addDays(from, 6) }
    }
    case 'month':
      return { from: { ...today, day: 1 }, to: { ...today, day: new Date(Date.UTC(today.year, today.month, 0)).getUTCDate() } }
    case 'next30':
      return { from: today, to: addDays(today, 29) }
    case 'next3m':
      return { from: today, to: addDays(addMonths(today, 3), -1) }
    case 'year':
      return { from: { year: today.year, month: 1, day: 1 }, to: { year: today.year, month: 12, day: 31 } }
    case 'next12m':
      return { from: today, to: addDays(addMonths(today, 12), -1) }
  }
}

/** The same day some months later (the last day of the month when it has fewer days). */
export function addMonths(d: YMD, n: number): YMD {
  const k = d.year * 12 + (d.month - 1) + n
  const year = Math.floor(k / 12)
  const month = (k % 12) + 1
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return { year, month, day: Math.min(d.day, last) }
}
