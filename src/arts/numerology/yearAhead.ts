// Numerology on the Year ahead page: each month's Personal Month, and the new Personal Year
// on 1 January when it falls in the window. yearahead/yearAhead.ts reads these through the
// registry, in its ORDER.yearAhead place.
import type { GdPerson } from '../../calendar/gooddays/person'
import { dateAtOffset, type YMD } from '../../core/time'
import type { ArtMonth, YaEvent } from '../../yearahead/yearAhead'
import type { YaWords } from '../../yearahead/words'
import { personalMonth, personalYear } from './numerology'

// The page's dates are on Bangkok's calendar (UTC+7), as in yearAhead.ts.
const yearOf = (ms: number) => dateAtOffset(ms, 7).getUTCFullYear()
const msOf = (d: YMD, hour = 12) => Date.UTC(d.year, d.month - 1, d.day, hour - 7)

export function numerologyMonth(p: GdPerson, ym: { year: number; month: number }, w: YaWords): ArtMonth {
  const n = personalMonth(p.birth, ym.year, ym.month)
  return { art: 'numerology', tone: 'neutral', title: w.numerology.monthTitle(n.value), text: '', term: w.numerology.monthTerm(n.master ?? n.value) }
}

export function numerologyEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  for (let y = yearOf(from); y <= yearOf(to); y++) {
    const d: YMD = { year: y, month: 1, day: 1 }
    const t = msOf(d, 0)
    if (t < from || t >= to) continue
    const n = personalYear(p.birth, y)
    out.push({ art: 'numerology', date: d, tone: 'neutral', title: w.numerology.yearTitle(n.value), text: w.numerology.yearText(n.value), term: w.numerology.yearTerm(n.master ?? n.value) })
  }
  return out
}
