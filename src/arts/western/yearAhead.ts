// Western astrology on the Year ahead page: each month's slow transits to the birth chart,
// and the dates in the window when a planet returns, the birthday comes or Mercury turns
// retrograde. yearAhead.ts reads these through the registry (ARTS.western.yearAhead).
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { Tone } from '../../core/tone/index.ts'
import { msOf, ymdOf } from '../../yearahead/dates.ts'
import type { ArtMonth, YaEvent } from '../../yearahead/types.ts'
import type { YaWords } from '../../yearahead/words.types.ts'
import { returns, transits, type Aspect } from './western.ts'
import { retroPeriods } from './westernDays.ts'
import type { DayTopic } from '../../core/agree/types.ts'

/**
 * The topics each personal point stands for: the Sun work, the Moon home and health, Mercury study
 * and travel, Venus love and money, Mars health and work, the Ascendant health, the Midheaven work.
 */
const POINT_TOPICS: Record<string, DayTopic[]> = { Sun: ['work'], Moon: ['home', 'health'], Mercury: ['study', 'travel'], Venus: ['love', 'money'], Mars: ['health', 'work'], Ascendant: ['health'], Midheaven: ['work'] }

/** The month's topics: each slow transit adds +1 (harmony) or −1 (tension) to its point's topics, within ±2; other topics have no view. */
export function westernMonthTopics(hits: { b: string; tone: 'good' | 'hard' | 'mixed' }[]): Partial<Record<DayTopic, number>> {
  const out: Partial<Record<DayTopic, number>> = {}
  for (const h of hits) for (const t of POINT_TOPICS[h.b] ?? []) out[t] = Math.max(-2, Math.min(2, (out[t] ?? 0) + (h.tone === 'good' ? 1 : h.tone === 'hard' ? -1 : 0)))
  return out
}

const PERSONAL = new Set(['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Ascendant', 'Midheaven'])
const SLOW = new Set(['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'])
function aspectTone(a: Aspect): 'good' | 'hard' | 'mixed' {
  if (a.nature === 'harmony') return 'good'
  if (a.nature === 'tension') return a.a === 'Jupiter' ? 'mixed' : 'hard'
  if (a.nature === 'blend') return a.a === 'Jupiter' ? 'good' : a.a === 'Saturn' || a.a === 'Pluto' ? 'hard' : 'mixed'
  return 'mixed'
}

/** The month's word: the slow planets touching the personal points at mid-month. */
export function yearMonth(p: GdPerson, { mid: t }: { mid: number }, w: YaWords): ArtMonth | null {
  if (!p.western) return null
  const hits = transits(p.western, new Date(t))
    .filter((a) => SLOW.has(a.a) && PERSONAL.has(a.b))
    .sort((x, y) => x.orb - y.orb)
  const good = hits.filter((a) => aspectTone(a) === 'good').length
  const hard = hits.filter((a) => aspectTone(a) === 'hard').length
  const tone: Tone = !hits.length ? 'neutral' : good > hard ? 'good' : hard > good ? 'hard' : 'mixed'
  const top = hits.slice(0, 3)
  const more = hits.length - top.length
  return {
    art: 'western',
    tone,
    title: hits.length ? w.western.title(top) : w.western.noneTitle,
    text: hits.length ? w.western.text(top, more) : w.western.noneText,
    term: hits.length ? w.western.term(top, more) : w.western.noneTerm,
    topics: westernMonthTopics(hits.map((h) => ({ b: h.b, tone: aspectTone(h) }))),
  }
}

/** The turning dates: Saturn and Jupiter returns, the birthday and Mercury turning retrograde. */
export function yearEvents(p: GdPerson, from: number, to: number, w: YaWords): YaEvent[] {
  const out: YaEvent[] = []
  const wc = p.western
  if (!wc) return out
  const y0 = ymdOf(from).year
  const y1 = ymdOf(to).year
  for (const body of ['Saturn', 'Jupiter'] as const)
    for (const d of returns(wc, body, y0, y1)) {
      const t = d.getTime()
      if (t >= from && t < to)
        out.push({
          art: 'western',
          date: ymdOf(t),
          tone: body === 'Jupiter' ? 'good' : 'mixed',
          title: w.western.returnTitle(body),
          text: w.western.returnText(body),
          term: w.western.returnTerm(body),
        })
    }
  const bd = p.birth
  for (let y = y0; y <= y1; y++) {
    const t = msOf({ year: y, month: bd.month, day: bd.day })
    if (t >= from && t < to) out.push({ art: 'western', date: { year: y, month: bd.month, day: bd.day }, tone: 'neutral', title: w.western.birthdayTitle, text: w.western.birthdayText, term: w.western.birthdayTerm })
  }
  for (let y = y0; y <= y1; y++)
    for (const r of retroPeriods(y).filter((x) => x.body === 'Mercury')) {
      const t = r.from.getTime()
      if (t >= from && t < to) out.push({ art: 'western', date: ymdOf(t), tone: 'mixed', title: w.western.retroTitle, text: w.western.retroText(ymdOf(r.to.getTime())), term: w.western.retroTerm })
    }
  return out
}
