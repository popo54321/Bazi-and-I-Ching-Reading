// Thai astrology on the Year ahead page: the months when a slow planet's sign change (or the
// Sun's) sets off birth points (ดาวจร). yearahead/yearAhead.ts works the window's triggers out
// once with thaiHighlights and reads each month with thaiYaMonth, in its ORDER.yearAhead place.
// They are not in the registry's yearAhead slot, because a month's reading needs the whole
// window's triggers, and the slot is given one month only.
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import { msOf } from '../../yearahead/dates.ts'
import type { ArtMonth } from '../../yearahead/types.ts'
import type { YaWords } from '../../yearahead/words.types.ts'
import { thaiChart, upcomingTransits, type Body } from './thai.ts'
import type { ThaiPoint, ThaiTrigger } from './yearAheadWords.ts'

export type Highlight = ReturnType<typeof upcomingTransits>[number]

export function thaiHighlights(p: GdPerson, from: number, to: number): Highlight[] {
  const c = thaiChart(p.chart, new Date(from))
  return upcomingTransits(c, Math.ceil((to - from) / 2_629_746_000) + 1).filter((h) => msOf(h.window.to) >= from && msOf(h.window.from) < to)
}

/** One Thai trigger as facts: a slow planet's sign change (or the Sun's) setting off birth points. */
function thaiTrigger(h: Highlight): ThaiTrigger {
  const pts = (kum: boolean) => h.hits.filter((x) => (x.aspect === 'kum') === kum).map((x) => x.point as ThaiPoint)
  const houses = [...new Set(h.hits.flatMap((x) => x.effectHouses.map((e) => e.house)))]
  return { body: h.body as Body, sign: h.sign, joins: pts(true), faces: pts(false), houses, from: h.window.from, to: h.window.to }
}

export function thaiYaMonth(all: Highlight[], y: number, m: number, w: YaWords): ArtMonth | null {
  const hs = all.filter((h) => h.window.from.year === y && h.window.from.month === m)
  if (!hs.length) return null
  const ts = hs.map(thaiTrigger)
  // The parts of life touched most often lead the title.
  const count = new Map<number, number>()
  for (const t of ts) for (const x of t.houses) count.set(x, (count.get(x) ?? 0) + 1)
  const houses = [...count.keys()].sort((a, b) => count.get(b)! - count.get(a)!)
  return {
    art: 'thai',
    tone: 'neutral',
    title: w.thai.title(houses),
    text: w.thai.join(ts.map(w.thai.trigger)),
    term: w.thai.joinTerms(ts.map(w.thai.term)),
  }
}
