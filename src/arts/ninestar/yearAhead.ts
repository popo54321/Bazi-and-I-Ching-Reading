// Nine Star Ki on the Year ahead page: each month's square for your star on the month's
// board, and the new Nine Star year at 立春 when it falls in the window. yearahead/yearAhead.ts
// reads these through the registry (ARTS.ninestar.yearAhead).
import { Lunar } from 'lunar-typescript'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { YMD } from '../../core/time/index.ts'
import { msOf, ymdOf } from '../../yearahead/dates.ts'
import type { ArtMonth, YaEvent } from '../../yearahead/types.ts'
import type { YaWords } from '../../yearahead/words.types.ts'
import { monthPeriod, solarYearMonth, yearPeriod, type Palace } from './ninestar.ts'
import { PALACE_THEME } from './texts.ts'

const PALACE_TONE = { favourable: 'good', mixed: 'mixed', challenging: 'hard' } as const

/** The month's word: the square your star sits in on the board in force at mid-month. */
export function nineStarYaMonth(p: GdPerson, { mid: t }: { mid: number }, w: YaWords): ArtMonth | null {
  if (!p.nineStar) return null
  const s = solarYearMonth(t)
  const per = monthPeriod(p.nineStar, s.year, s.month)
  const mine = per.mine as Palace
  return { art: 'ninestar', tone: PALACE_TONE[PALACE_THEME[mine].tone], title: w.ninestar.monthTitle(mine), text: w.ninestar.monthText(mine), term: w.ninestar.monthTerm(mine) }
}

/** The turning dates: each 立春 in the window, when your star moves to a new square for the year. */
export function nineStarYaEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  if (!p.nineStar) return []
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year; y++) {
    const lichun = Lunar.fromYmd(y, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const mine = yearPeriod(p.nineStar, y).mine as Palace
    out.push({ art: 'ninestar', date: d, tone: PALACE_TONE[PALACE_THEME[mine].tone], title: w.ninestar.yearTitle(mine), text: w.ninestar.yearText(mine), term: w.ninestar.yearTerm(mine) })
  }
  return out
}
