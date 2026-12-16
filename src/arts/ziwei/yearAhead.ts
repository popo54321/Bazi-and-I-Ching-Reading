// Zi Wei Dou Shu on the Year ahead page: each month's 流月 palace with its count of good days and
// days to take care, and each Lunar New Year in the window with the year's 流年 palace.
// yearAhead.ts reads these through the registry (ARTS.ziwei.yearAhead). The chart is the one the
// Good days person already keeps (GdPerson.ziwei), so nothing needs working out once per window.
import { Lunar } from 'lunar-typescript'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { YMD } from '../../calendar/gooddays/types.ts'
import type { Tone } from '../../core/tone/index.ts'
import { msOf, ymdOf } from '../../yearahead/dates.ts'
import type { ArtMonth, YaEvent } from '../../yearahead/types.ts'
import type { YaWords } from '../../yearahead/words.types.ts'
import type { ZiweiChart } from './chart.ts'
import { flowMonth, periodFor } from './flow.ts'

function ziweiMonth(c: ZiweiChart, y: number, m: number, w: YaWords): ArtMonth {
  const days = flowMonth(c, y, m)
  const good = days.filter((d) => d.feel === 'good').length
  const caution = days.filter((d) => d.feel === 'caution').length
  const mid = days[Math.min(14, days.length - 1)]
  const name = c.palaces[mid.monthPos].name
  const tone: Tone = good >= caution * 1.5 && good > 0 ? 'good' : caution >= good * 1.5 && caution > 0 ? 'hard' : 'mixed'
  return { art: 'ziwei', tone, title: w.ziwei.monthTitle(name), text: w.ziwei.monthText(good, caution), term: w.ziwei.monthTerm(name) }
}

function ziweiEvents(c: ZiweiChart, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (let ly = ymdOf(from).year - 1; ly <= ymdOf(to).year; ly++) {
    const s = Lunar.fromYmd(ly, 1, 1).getSolar()
    const d: YMD = { year: s.getYear(), month: s.getMonth(), day: s.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    const per = periodFor(c, ly)
    const name = c.palaces[per.year].name
    out.push({ art: 'ziwei', date: d, tone: 'neutral', title: w.ziwei.yearTitle(name), text: w.ziwei.yearText(name), term: w.ziwei.yearTerm(name) })
  }
  return out
}

/** The person's chart, or null without a birth time. */
const chartOf = (p: GdPerson): ZiweiChart | null => (p.timeKnown ? (p.ziwei ?? null) : null)

/** The month's word: its 流月 palace and how many of its days are good or need care. */
export function yearMonth(p: GdPerson, { year, month }: { year: number; month: number }, w: YaWords): ArtMonth | null {
  const c = chartOf(p)
  return c ? ziweiMonth(c, year, month, w) : null
}

/** Each Lunar New Year in the window, with the palace the new year falls in. */
export function yearEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const c = chartOf(p)
  return c ? ziweiEvents(c, from, to, w) : []
}
