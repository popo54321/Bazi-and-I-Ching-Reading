// Hindu festival dates, worked out from the Moon and the Sun for New Delhi, as
// the North Indian almanacs do. Months are counted from new moon to new moon
// (amanta, as panchang.ts does), so a festival that North India puts in the dark
// half of one month and the South in the month before lands on the same day.
// Each festival takes the day on which its lunar day (tithi) is in force at the
// part of the day its own rule names: sunrise, midday, the afternoon, the evening
// after sunset (pradosh) or midnight (nishita). Checked against timeanddate.com's
// tables for India in festivals.test.ts.
import { A } from '../../astro/ephemeris.ts'
import { localToUtc } from '../../chart/engine/time.ts'
import { addDays, type YMD } from '../../core/time/date.ts'
import { amantaMonth } from '../../arts/vedic/panchang.ts'
import { panchangIndices, sunMoon } from '../../arts/vedic/vedic.ts'

const DAY = 86_400_000
const MIN = 60_000
const IST = 5.5 * 3_600_000
const DELHI = new A.Observer(28.61, 77.21, 0)

/** Amanta months: 0 Chaitra … 4 Shravana, 5 Bhadrapada, 6 Ashwin, 10 Magha, 11 Phalguna. */
type Month = number
/** Lunar day 1–15 in the bright half, 16–30 in the dark half (30 is the new moon). */
type Tithi = number

const istDate = (ms: number): YMD => {
  const d = new Date(ms + IST)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

interface SunDay {
  date: YMD
  rise: number
  set: number
  nextRise: number
}

function sunDay(date: YMD): SunDay {
  const midnight = localToUtc({ ...date, hour: 0, minute: 0 }, 'Asia/Kolkata')
  const rise = A.SearchRiseSet(A.Body.Sun, DELHI, 1, new Date(midnight), 1)!.date.getTime()
  const set = A.SearchRiseSet(A.Body.Sun, DELHI, -1, new Date(rise), 1)!.date.getTime()
  const nextRise = A.SearchRiseSet(A.Body.Sun, DELHI, 1, new Date(set), 1)!.date.getTime()
  return { date, rise, set, nextRise }
}

/** When a lunar day starts and ends: the Moon 12° further ahead of the Sun each time. */
interface Span {
  start: number
  end: number
}

/** The lunar day `tithi` of the (not leap) month `month` whose days fall around Gregorian `year`. */
function tithiSpans(year: number, month: Month, tithi: Tithi): Span[] {
  const out: Span[] = []
  let nm = A.SearchMoonPhase(0, new Date(Date.UTC(year - 1, 10, 15)), 40)!.date.getTime()
  const stop = Date.UTC(year + 1, 1, 15)
  while (nm < stop) {
    const m = amantaMonth(nm + 6 * 3_600_000)
    if (m.month === month && !m.adhika) {
      const start = tithi === 1 ? nm : A.SearchMoonPhase((tithi - 1) * 12, new Date(nm + MIN), 35)!.date.getTime()
      const end = A.SearchMoonPhase((tithi * 12) % 360, new Date(start + MIN), 35)!.date.getTime()
      out.push({ start, end })
    }
    nm = A.SearchMoonPhase(0, new Date(nm + DAY), 40)!.date.getTime()
  }
  return out
}

const within = (s: Span, t: number) => t >= s.start && t < s.end

/** The days (in Delhi) the lunar day touches, with their sunrise and sunset. */
function daysOf(s: Span): SunDay[] {
  const out: SunDay[] = []
  for (let d = addDays(istDate(s.start), -1); ; d = addDays(d, 1)) {
    const sd = sunDay(d)
    if (sd.rise > s.end) break
    out.push(sd)
  }
  return out
}

type Kala = 'sunrise' | 'midday' | 'afternoon' | 'evening' | 'midnight'

/** The moment of the day each rule looks at. */
function moment(d: SunDay, kala: Kala): number {
  const len = d.set - d.rise
  switch (kala) {
    case 'sunrise':
      return d.rise + MIN
    case 'midday':
      return d.rise + len * 0.5
    case 'afternoon':
      return d.rise + len * 0.7
    case 'evening':
      return d.set + 72 * MIN
    case 'midnight':
      return (d.set + d.nextRise) / 2
  }
}

/** The first day on which the lunar day holds the moment, else the day it starts in Delhi after sunrise. */
function pick(s: Span, kala: Kala, last = false): YMD {
  const days = daysOf(s).filter((d) => within(s, moment(d, kala)))
  if (days.length) return (last ? days[days.length - 1] : days[0]).date
  return istDate(Math.max(s.start, sunDay(istDate(s.start)).rise))
}

const forYear = (year: number, month: Month, tithi: Tithi, f: (s: Span) => YMD): YMD | null =>
  tithiSpans(year, month, tithi).map(f).find((d) => d.year === year) ?? null

/** Vishti (Bhadra), the half lunar day when no auspicious rite is begun. */
const bhadra = (t: number) => {
  const k = panchangIndices(t).karana
  return k > 0 && k < 57 && k % 7 === 0
}

/**
 * Holika Dahan, the bonfire on the evening of the full moon of Phalguna, by
 * Dharmasindhu's rule: the first evening the full moon is in force, unless Bhadra
 * lasts past that midnight, the full moon lasts three watches (three quarters of
 * daylight) into the next day, and the next lunar day is a growing one; then the
 * next evening. A lunar eclipse on the full moon counts like a growing lunar day,
 * as the almanacs read 2026.
 */
function holikaDahan(s: Span): YMD {
  const days = daysOf(s)
  const first = days.find((d) => within(s, moment(d, 'evening')))
  if (!first) return pick(s, 'sunrise')
  const midnight = moment(first, 'midnight')
  const next = days.find((d) => d.rise > first.rise)
  const longNext = next !== undefined && within(s, next.rise) && s.end - next.rise >= ((next.set - next.rise) * 3) / 4
  if (!longNext || !within(s, midnight) || !bhadra(midnight)) return first.date
  const pratipadaEnd = A.SearchMoonPhase(192, new Date(s.end + MIN), 5)!.date.getTime()
  const growing = pratipadaEnd - s.end > DAY
  const eclipse = within(s, A.SearchLunarEclipse(new Date(s.start - 2 * DAY)).peak.date.getTime())
  return growing || eclipse ? next.date : first.date
}

/** Raksha Bandhan: the day the full moon of Shravana holds at sunrise for at least 2 h 24 m, else the day before. */
function rakshaBandhan(s: Span): YMD {
  const days = daysOf(s)
  const held = days.find((d) => within(s, d.rise))
  if (held && s.end - held.rise >= 144 * MIN) return held.date
  if (held) return addDays(held.date, -1)
  return pick(s, 'afternoon')
}

/**
 * Vijayadashami: the first day the tenth lunar day covers the whole afternoon
 * (the fourth fifth of daylight); if no day does, the day it holds at sunrise.
 */
function dussehra(s: Span): YMD {
  const days = daysOf(s)
  const full = days.find((d) => within(s, d.rise + (d.set - d.rise) * 0.6) && within(s, d.rise + (d.set - d.rise) * 0.8))
  return full?.date ?? pick(s, 'sunrise')
}

/** The day the Sun enters sidereal Capricorn, in India's time; after sunset in Delhi, the next day. */
function makarSankranti(year: number): YMD {
  let lo = Date.UTC(year, 0, 5)
  let hi = Date.UTC(year, 0, 25)
  const past = (t: number) => {
    const s = sunMoon(t).sun
    return s >= 270 && s < 300
  }
  while (hi - lo > MIN) {
    const mid = (lo + hi) / 2
    if (past(mid)) hi = mid
    else lo = mid
  }
  const day = istDate(hi)
  return hi > sunDay(day).set ? addDays(day, 1) : day
}

/** What the Hindu dates are called by. */
export type HinduRule = 'makar-sankranti' | 'maha-shivaratri' | 'holi' | 'raksha-bandhan' | 'janmashtami' | 'ganesh-chaturthi' | 'navaratri' | 'dussehra' | 'diwali'

/** The first day of a Hindu festival in a Gregorian year (null if it falls outside the year). */
export function hinduDate(rule: HinduRule, year: number): YMD | null {
  switch (rule) {
    case 'makar-sankranti':
      return makarSankranti(year)
    case 'maha-shivaratri':
      return forYear(year, 10, 29, (s) => pick(s, 'midnight'))
    case 'holi':
      // The bonfire evening; the colours are the day after.
      return forYear(year, 11, 15, holikaDahan)
    case 'raksha-bandhan':
      return forYear(year, 4, 15, rakshaBandhan)
    case 'janmashtami':
      return forYear(year, 4, 23, (s) => pick(s, 'sunrise'))
    case 'ganesh-chaturthi':
      return forYear(year, 5, 4, (s) => pick(s, 'midday'))
    case 'navaratri':
      return forYear(year, 6, 1, (s) => pick(s, 'sunrise'))
    case 'dussehra':
      return forYear(year, 6, 10, dussehra)
    case 'diwali':
      return forYear(year, 6, 30, (s) => pick(s, 'evening'))
  }
}
