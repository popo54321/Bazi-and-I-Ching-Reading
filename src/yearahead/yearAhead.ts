// The year ahead: twelve months from a starting month, each read by the arts that have a
// monthly cycle (Bazi month pillars, Vedic dasha sub-periods, Western slow transits, Nine Star Ki
// month boards, Zi Wei flowing months, numerology Personal Months), plus the dates in the window
// when something bigger turns over (a new Chinese year or luck pillar, a dasha change, a planet's
// return, a Korean 삼재 year, a Thai slow-planet trigger, a new Personal Year).
import type { GdPerson } from '../calendar/gooddays/person'
import type { YMD } from '../calendar/gooddays/types'
import { thaiHighlights, thaiYaMonth, type Highlight } from '../arts/thai/yearAhead'
import { pick, type Lang } from '../i18n/lang'
import { EN, YA_WORDS, type YaWords } from './words'
import { safeOr } from '../core/text'
import { msOf } from './dates'
import { monthNetTone, type Tone } from '../core/tone'
import { ARTS, ORDER } from '../arts/registry'
import type { ArtId } from '../arts/types'

export type { Tone } from '../core/tone'

/** One art's word on a month: a title and text in everyday words, and the art's own term for it. */
export interface ArtMonth {
  art: ArtId
  tone: Tone
  title: string
  text: string
  term: string
}

export interface YaMonth {
  year: number
  month: number
  label: string
  arts: ArtMonth[]
  tone: Tone
  good: number
  hard: number
}

export interface YaEvent {
  art: ArtId
  date: YMD
  tone: Tone
  title: string
  text: string
  term: string
}

export interface YearAhead {
  months: YaMonth[]
  events: YaEvent[]
  best: YaMonth[]
  hardest: YaMonth[]
}

/** What each art reads for the year, named for this page rather than for choosing days. */
export const YA_ART: Partial<Record<ArtId, { name: string; how: string }>> = EN.art
/** A date as the page writes it: "15 Mar 2026", or "15 มี.ค. 2026" in Thai. */
export const fmtYmd = (d: YMD, lang: Lang = 'en') => pick(YA_WORDS, lang).date(d)
const addMonths = (y: number, m: number, k: number) => ({ year: y + Math.floor((m - 1 + k) / 12), month: ((m - 1 + k) % 12) + 1 })

// ---------- Together ----------

/** The month's overall tone: arts that call it good, less those that call it hard, against a third of those with a view. */
export function monthTone(arts: ArtMonth[]): Pick<YaMonth, 'tone' | 'good' | 'hard'> {
  const good = arts.filter((a) => a.tone === 'good').length
  const hard = arts.filter((a) => a.tone === 'hard').length
  const n = arts.filter((a) => a.tone !== 'neutral').length
  return { tone: monthNetTone(good, hard, n), good, hard }
}

/** What yearAhead works out once and hands to each art's readers. */
interface YaCtx {
  p: GdPerson
  w: YaWords
  from: number
  to: number
  thai: Highlight[]
}

/**
 * Thai astrology's word on a month, which yearAhead.ts still reads itself: it works out the
 * triggers for the whole window once (thaiHighlights), and the registry's yearAhead slot is
 * given one month at a time. Every other art gives its month in the registry (yearAhead.month).
 */
const MONTH: Partial<Record<ArtId, (c: YaCtx, year: number, month: number, mid: number) => ArtMonth | null>> = {
  thai: ({ thai, w }, year, month) => thaiYaMonth(thai, year, month, w),
}

/** One art's word on a month: from the registry, or from MONTH for Thai. */
function monthOf(id: ArtId, c: YaCtx, year: number, month: number, mid: number): ArtMonth | null {
  const read = ARTS[id].yearAhead?.month
  return read ? safeOr(() => read(c.p, { year, month, mid }, c.w), null) : (MONTH[id]?.(c, year, month, mid) ?? null)
}

/** One art's turning dates, from the registry (yearAhead.keyDates). */
function eventsOf(id: ArtId, c: YaCtx): YaEvent[] {
  const read = ARTS[id].yearAhead?.keyDates
  return read ? safeOr(() => read(c.p, c.from, c.to, c.w), []) : []
}

export function yearAhead(p: GdPerson, start: { year: number; month: number }, count = 12, lang: Lang = 'en'): YearAhead {
  const w = pick(YA_WORDS, lang)
  const from = msOf({ ...start, day: 1 }, 0)
  const endYm = addMonths(start.year, start.month, count)
  const to = msOf({ ...endYm, day: 1 }, 0)
  const thai = safeOr(() => thaiHighlights(p, from, to), [])
  const c: YaCtx = { p, w, from, to, thai }
  const months: YaMonth[] = []
  for (let k = 0; k < count; k++) {
    const { year, month } = addMonths(start.year, start.month, k)
    const mid = msOf({ year, month, day: 15 })
    const arts = ORDER.yearAhead.map((id) => monthOf(id, c, year, month, mid)).filter((x): x is ArtMonth => !!x)
    months.push({ year, month, label: w.monthLabel(year, month), arts, ...monthTone(arts) })
  }
  const events = ORDER.yearAhead.flatMap((id) => eventsOf(id, c)).sort((a, b) => msOf(a.date) - msOf(b.date))
  return withRanks(months, events)
}

function withRanks(months: YaMonth[], events: YearAhead['events']): YearAhead {
  const score = (m: YaMonth) => m.good - m.hard
  const ranked = [...months].sort((a, b) => score(b) - score(a) || a.year - b.year || a.month - b.month)
  return {
    months,
    events,
    best: ranked.filter((m) => m.tone === 'good').slice(0, 3),
    hardest: ranked.reverse().filter((m) => m.tone === 'hard').slice(0, 3),
  }
}

/** Every art that has something to say in this year: in a month or on a date. */
export const yearArts = (ya: YearAhead): ArtId[] => [...new Set([...ya.months.flatMap((m) => m.arts.map((a) => a.art)), ...ya.events.map((e) => e.art)])]

/** The year with some arts left out: each month's mark, the best and hardest months and the dates are worked out again. */
export function filterYear(ya: YearAhead, hidden: ArtId[]): YearAhead {
  if (!hidden.length) return ya
  const months = ya.months.map((m) => {
    const arts = m.arts.filter((a) => !hidden.includes(a.art))
    return { ...m, arts, ...monthTone(arts) }
  })
  return withRanks(months, ya.events.filter((e) => !hidden.includes(e.art)))
}

