// The date of every festival in a given year, worked out from its own calendar:
// the Thai lunar calendar (suriyayatra), the Chinese lunar calendar
// (lunar-typescript) and the solar terms, the Hindu lunar calendar (hindu.ts),
// and the Gregorian dates Japan has kept since 1873.
import { Lunar } from 'lunar-typescript'
import { buddhistHolyDays, fromThaiLunar, HOLY_DAYS_BE_RANGE, toThaiLunar } from 'suriyayatra'
import { getSolarTerms } from '../../core/almanac/solarTerms.ts'
import { addDays, type YMD } from '../../core/time/date.ts'
import { hinduDate, type HinduRule } from './hindu.ts'

/** When a festival falls in one year: its first day and, for a festival of several days, its last. */
export interface FestivalDate {
  start: YMD
  end?: YMD
}

const ymd = (year: number, month: number, day: number): YMD => ({ year, month, day })
const span = (start: YMD, days: number): FestivalDate => ({ start, end: addDays(start, days - 1) })

/** Years every calendar here covers: the Thai lunar calendar is the narrowest. */
export const FESTIVAL_YEARS = { from: HOLY_DAYS_BE_RANGE.fromBe - 543, to: HOLY_DAYS_BE_RANGE.toBe - 543 } as const

// ---------- Thai ----------

type ThaiHoly = 'makhaBucha' | 'visakhaBucha' | 'asalhaBucha' | 'khaoPhansa' | 'okPhansa' | 'loyKrathong'
const thaiHoly = (year: number, key: ThaiHoly): YMD => buddhistHolyDays(year + 543)[key]

/** วันสารทไทย: the last day of the tenth lunar month (แรม 15 ค่ำ เดือน 10, or แรม 14 in a short month). */
function sartThai(year: number): YMD {
  const cs = toThaiLunar(ymd(year, 6, 1)).cs
  for (const day of [15, 14]) {
    const d = fromThaiLunar({ cs, month: 10, phase: 'waning', day })
    const back = toThaiLunar(d)
    if (back.month === 10 && back.phase === 'waning' && back.day === day) return d
  }
  return fromThaiLunar({ cs, month: 10, phase: 'waning', day: 14 })
}

// ---------- Chinese ----------

/** A day of the Chinese lunar calendar that falls in a Gregorian year (lunar years `year - 1` and `year` tried). */
function chinese(year: number, month: number, day: number): YMD | null {
  for (const ly of [year - 1, year]) {
    const s = Lunar.fromYmd(ly, month, day).getSolar()
    if (s.getYear() === year) return ymd(s.getYear(), s.getMonth(), s.getDay())
  }
  return null
}

/** The day a solar term falls on, in a time zone (hours east of UTC). */
function term(year: number, zh: string, offset: number): YMD {
  const t = getSolarTerms(year, offset).find((x) => x.zh === zh)!
  return ymd(t.at.year, t.at.month, t.at.day)
}

/** 除夕, the last day of the lunar year, before the Spring Festival of `year`. */
const newYearsEve = (year: number): YMD => {
  const s = Lunar.fromYmd(year, 1, 1).getSolar()
  return addDays(ymd(s.getYear(), s.getMonth(), s.getDay()), -1)
}

// ---------- The rules ----------

/** How each festival's date is found. The id is the festival's id in data.ts. */
const RULES: Record<string, (year: number) => FestivalDate | null> = {
  // Thai
  songkran: (y) => ({ start: ymd(y, 4, 13), end: ymd(y, 4, 15) }),
  'makha-bucha': (y) => ({ start: thaiHoly(y, 'makhaBucha') }),
  'visakha-bucha': (y) => ({ start: thaiHoly(y, 'visakhaBucha') }),
  'asanha-bucha': (y) => ({ start: thaiHoly(y, 'asalhaBucha') }),
  'khao-phansa': (y) => ({ start: thaiHoly(y, 'khaoPhansa') }),
  'sart-thai': (y) => ({ start: sartThai(y) }),
  'ok-phansa': (y) => ({ start: thaiHoly(y, 'okPhansa'), end: addDays(thaiHoly(y, 'okPhansa'), 1) }),
  kathin: (y) => ({ start: addDays(thaiHoly(y, 'okPhansa'), 1), end: thaiHoly(y, 'loyKrathong') }),
  'loy-krathong': (y) => ({ start: thaiHoly(y, 'loyKrathong') }),
  // Chinese
  'chinese-new-year': (y) => {
    const eve = newYearsEve(y)
    // วันจ่าย (shopping), วันไหว้ (offerings, New Year's Eve) and วันเที่ยว (visiting, New Year's Day).
    return { start: addDays(eve, -1), end: addDays(eve, 1) }
  },
  'lantern-festival': (y) => {
    const d = chinese(y, 1, 15)
    return d && { start: d }
  },
  qingming: (y) => ({ start: term(y, '清明', 8) }),
  'dragon-boat': (y) => {
    const d = chinese(y, 5, 5)
    return d && { start: d }
  },
  'ghost-festival': (y) => {
    const d = chinese(y, 7, 15)
    return d && { start: d }
  },
  'mid-autumn': (y) => {
    const d = chinese(y, 8, 15)
    return d && { start: d }
  },
  'vegetarian-festival': (y) => {
    const d = chinese(y, 9, 1)
    // The nine days of the ninth month; most shrines start the evening before.
    return d && span(d, 9)
  },
  dongzhi: (y) => ({ start: term(y, '冬至', 8) }),
  'kitchen-god': (y) => {
    const d = chinese(y, 12, 24)
    return d && { start: d }
  },
  // Indian
  ...Object.fromEntries(
    (['makar-sankranti', 'maha-shivaratri', 'raksha-bandhan', 'janmashtami', 'ganesh-chaturthi'] as const satisfies readonly HinduRule[]).map((r) => [
      r,
      (y: number) => {
        const d = hinduDate(r, y)
        return d && { start: d }
      },
    ]),
  ),
  holi: (y) => {
    const d = hinduDate('holi', y)
    return d && { start: d, end: addDays(d, 1) }
  },
  navaratri: (y) => {
    const start = hinduDate('navaratri', y)
    const end = hinduDate('dussehra', y)
    return start && end && { start, end }
  },
  diwali: (y) => {
    // The night of Lakshmi Puja, the main day of the five.
    const d = hinduDate('diwali', y)
    return d && { start: d }
  },
  // Japanese
  shogatsu: (y) => ({ start: ymd(y, 1, 1), end: ymd(y, 1, 3) }),
  setsubun: (y) => ({ start: addDays(term(y, '立春', 9), -1) }),
  hinamatsuri: (y) => ({ start: ymd(y, 3, 3) }),
  'spring-higan': (y) => {
    const eq = term(y, '春分', 9)
    return { start: addDays(eq, -3), end: addDays(eq, 3) }
  },
  'kodomo-no-hi': (y) => ({ start: ymd(y, 5, 5) }),
  tanabata: (y) => ({ start: ymd(y, 7, 7) }),
  obon: (y) => ({ start: ymd(y, 8, 13), end: ymd(y, 8, 16) }),
  'autumn-higan': (y) => {
    const eq = term(y, '秋分', 9)
    return { start: addDays(eq, -3), end: addDays(eq, 3) }
  },
  'shichi-go-san': (y) => ({ start: ymd(y, 11, 15) }),
  omisoka: (y) => ({ start: ymd(y, 12, 31) }),
}

/** The ids that have a date rule, for the test that every festival has one. */
export const DATED_IDS: readonly string[] = Object.keys(RULES)

const cache = new Map<string, FestivalDate | null>()

/** When a festival falls in a Gregorian year, or null if it has no day that year (or the year is out of range). */
export function festivalDate(id: string, year: number): FestivalDate | null {
  if (year < FESTIVAL_YEARS.from || year > FESTIVAL_YEARS.to) return null
  const key = `${id}@${year}`
  if (!cache.has(key)) cache.set(key, RULES[id]?.(year) ?? null)
  return cache.get(key) ?? null
}
