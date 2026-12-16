// Korean Saju on the Year ahead page: dated events only, one at each 입춘 that opens a 삼재 year
// (Saju has no monthly reader). yearAhead.ts reads this through the registry (ARTS.saju.yearAhead).
import { Lunar } from 'lunar-typescript'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { YMD } from '../../calendar/gooddays/types.ts'
import { msOf, ymdOf } from '../../yearahead/dates.ts'
import type { YaEvent } from '../../yearahead/types.ts'
import type { YaWords } from '../../yearahead/words.types.ts'
import { sajuChart } from './chart.ts'
import { seun } from './daeun.ts'

/** Each 삼재 year that begins (at 입춘) in the window. */
export function yearEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  const y0 = ymdOf(from).year
  const c = sajuChart(p.chart)
  for (const s of seun(c, y0, ymdOf(to).year - y0 + 1)) {
    if (!s.samjae) continue
    const lichun = Lunar.fromYmd(s.year, 1, 1).getJieQiTable()['立春']
    const d: YMD = { year: lichun.getYear(), month: lichun.getMonth(), day: lichun.getDay() }
    const t = msOf(d)
    if (t < from || t >= to) continue
    out.push({ art: 'saju', date: d, tone: 'hard', title: w.saju.title(s.samjae), text: w.saju.text, term: w.saju.term(s.stem, s.branch, s.samjae) })
  }
  return out
}
