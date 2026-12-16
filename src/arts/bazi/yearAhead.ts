// Bazi on the Year ahead page: each month's pillar against the birth chart, and the dates in the
// window when a new Chinese year (立春) or a new ten-year luck pillar begins. yearAhead.ts reads
// these through the registry (ARTS.bazi.yearAhead). The chart is the one the Good days person
// already keeps, so nothing is worked out once per window.
import { Lunar, Solar } from 'lunar-typescript'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { Branch, Stem } from '../../core/ganzhi/index.ts'
import type { YMD } from '../../core/time/index.ts'
import { msOf, ymdOf } from '../../yearahead/dates.ts'
import type { ArtMonth, YaEvent } from '../../yearahead/types.ts'
import type { YaWords } from '../../yearahead/words.types.ts'
import { assessPillar } from './flow.ts'
import { plainFacts } from './plainLuck.ts'

const VERDICT_TONE = { favourable: 'good', mixed: 'mixed', challenging: 'hard' } as const

/** A month: the Chinese month pillar that holds the 15th against the person's chart. */
export function baziMonth(p: GdPerson, { year: y, month: m }: { year: number; month: number }, w: YaWords): ArtMonth {
  // The Chinese month changes at a solar term between the 4th and 8th, so the 15th sits in the month that starts this calendar month.
  const gz = Solar.fromYmd(y, m, 15).getLunar().getMonthInGanZhiExact()
  const a = assessPillar(gz[0] as Stem, gz[1] as Branch, p.pillars, p.strength)
  const f = plainFacts(a, p.strength)
  return { art: 'bazi', tone: VERDICT_TONE[a.verdict], title: w.bazi.monthTitle(f), text: w.bazi.monthText(f), term: w.bazi.monthTerm(gz) }
}

/** The turning dates: each 立春 that starts a new Chinese year, and each new ten-year luck pillar. */
export function baziEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (let y = ymdOf(from).year; y <= ymdOf(to).year + 1; y++) {
    const lichun = Lunar.fromYmd(y, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const gz = Lunar.fromYmd(y, 1, 1).getYearInGanZhiExact()
    const a = assessPillar(gz[0] as Stem, gz[1] as Branch, p.pillars, p.strength)
    out.push({ art: 'bazi', date: d, tone: VERDICT_TONE[a.verdict], title: w.bazi.yearTitle(a.verdict), text: w.bazi.yearText(plainFacts(a, p.strength)), term: w.bazi.yearTerm(gz) })
  }
  const luck = p.chart.luck
  for (const lp of luck.pillars) {
    const d: YMD = { year: luck.startDate.year + 10 * (lp.index - 1), month: luck.startDate.month, day: luck.startDate.day }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const a = assessPillar(lp.stem, lp.branch, p.pillars, p.strength)
    const text = w.bazi.periodText(plainFacts(a, p.strength), { from: d.year, to: d.year + 9, mid: d.year + 5 })
    out.push({ art: 'bazi', date: d, tone: VERDICT_TONE[a.verdict], title: w.bazi.luckTitle, text, term: w.bazi.luckTerm(lp.stem, lp.branch) })
  }
  return out
}
