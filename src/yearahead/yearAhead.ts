// The year ahead: twelve months from a starting month, each read by the arts that have a
// monthly cycle (Bazi month pillars, Vedic dasha sub-periods, Western slow transits, Nine Star Ki
// month boards, Zi Wei flowing months, numerology Personal Months), plus the dates in the window
// when something bigger turns over (a new Chinese year or luck pillar, a dasha change, a planet's
// return, a Korean 삼재 year, a Thai slow-planet trigger, a new Personal Year).
import type { GdPerson } from '../calendar/gooddays/person.ts'
import type { YMD } from '../calendar/gooddays/types.ts'
import { thaiHighlights, thaiYaMonth, type Highlight } from '../arts/thai/yearAhead.ts'
import { pick, type Lang } from '../i18n/lang.ts'
import { YA_WORDS } from './words.ts'
import type { YaWords } from './words.types.ts'
import { safeOr } from '../core/text/index.ts'
import { msOf } from './dates.ts'
import type { Tone } from '../core/tone/index.ts'
import { combineRow, DAY_TOPICS, overall, VERDICT_RANK, type ArtScore, type DayTopic, type RowResult, type TraditionId, type Verdict } from '../core/agree/index.ts'
import { ARTS, ART_BASE, ORDER } from '../arts/registry.ts'
import type { ArtId } from '../arts/ids.ts'

import type { ArtMonth, MonthTogether, YaEvent, YaMonth, YearAhead } from './types.ts'

export type { ArtMonth, YaMonth, YearAhead } from './types.ts'

/** A date as the page writes it: "15 Mar 2026", or "15 มี.ค. 2026" in Thai. */
export const fmtYmd = (d: YMD, lang: Lang = 'en') => pick(YA_WORDS, lang).date(d)
const addMonths = (y: number, m: number, k: number) => ({ year: y + Math.floor((m - 1 + k) / 12), month: ((m - 1 + k) % 12) + 1 })

// ---------- Together ----------

/** Options for reading the months together: the user's own tradition. */
export interface YaOptions {
  own?: TraditionId | null
  /** Whether the person's birth hour is known (arts that lean on it count half without it). */
  timeKnown?: boolean
}

/** A combined result as a month mark: Very good and Good are good, Avoid hard, Split and Mixed mixed, no view neutral. */
const TONE_OF: Record<Verdict, Tone> = { veryGood: 'good', good: 'good', split: 'mixed', mixed: 'mixed', avoid: 'hard' }

/** The month read topic by topic from each art's topic scores, and combined by tradition (core/agree). */
export function monthTogether(arts: ArtMonth[], opts: YaOptions = {}): MonthTogether {
  const topics: Partial<Record<DayTopic, RowResult>> = {}
  for (const t of DAY_TOPICS) {
    const scores: ArtScore[] = []
    for (const a of arts) {
      const v = a.topics?.[t]
      if (v == null) continue
      const half = ARTS[a.art].topics.hour && opts.timeKnown === false
      scores.push({ art: a.art, tradition: ART_BASE[a.art].tradition, score: v, weight: half ? 0.5 : 1, ...(half ? { half: 'hour' as const } : {}), why: a.title })
    }
    topics[t] = combineRow(scores, { own: opts.own })
  }
  return { topics, overall: overall(topics, DAY_TOPICS, { own: opts.own }) }
}

/** The month's mark from the topics, and how many arts call it good and hard. */
export function monthTone(arts: ArtMonth[], opts: YaOptions = {}): Pick<YaMonth, 'tone' | 'good' | 'hard' | 'together'> {
  const together = monthTogether(arts, opts)
  const v = together.overall.result.verdict
  return { tone: v ? TONE_OF[v] : 'neutral', good: arts.filter((a) => a.tone === 'good').length, hard: arts.filter((a) => a.tone === 'hard').length, together }
}

/** What yearAhead works out once and hands to each art's readers. */
interface YaCtx {
  p: GdPerson
  w: YaWords
  from: number
  to: number
  thai: Highlight[]
  opts: YaOptions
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

export function yearAhead(p: GdPerson, start: { year: number; month: number }, count = 12, lang: Lang = 'en', own: TraditionId | null = null): YearAhead {
  const w = pick(YA_WORDS, lang)
  const from = msOf({ ...start, day: 1 }, 0)
  const endYm = addMonths(start.year, start.month, count)
  const to = msOf({ ...endYm, day: 1 }, 0)
  const thai = safeOr(() => thaiHighlights(p, from, to), [])
  const c: YaCtx = { p, w, from, to, thai, opts: { own, timeKnown: p.timeKnown } }
  const months: YaMonth[] = []
  for (let k = 0; k < count; k++) {
    const { year, month } = addMonths(start.year, start.month, k)
    const mid = msOf({ year, month, day: 15 })
    const arts = ORDER.yearAhead.map((id) => monthOf(id, c, year, month, mid)).filter((x): x is ArtMonth => !!x)
    months.push({ year, month, label: w.monthLabel(year, month), arts, ...monthTone(arts, c.opts) })
  }
  const events = ORDER.yearAhead.flatMap((id) => eventsOf(id, c)).sort((a, b) => msOf(a.date) - msOf(b.date))
  return withRanks(months, events, c.opts)
}

/** A month's place in the ranking: its result first (Split below Good, above Mixed), then its score. */
const rankOf = (m: YaMonth) => {
  const r = m.together.overall.result
  return r.verdict ? VERDICT_RANK[r.verdict] * 10 + r.score : 10
}

function withRanks(months: YaMonth[], events: YearAhead['events'], opts: YaOptions): YearAhead {
  const score = rankOf
  const ranked = [...months].sort((a, b) => score(b) - score(a) || a.year - b.year || a.month - b.month)
  return {
    months,
    events,
    opts,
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
    return { ...m, arts, ...monthTone(arts, ya.opts) }
  })
  return withRanks(months, ya.events.filter((e) => !hidden.includes(e.art)), ya.opts)
}

