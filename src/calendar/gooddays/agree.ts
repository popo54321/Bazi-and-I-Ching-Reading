// The arts' day verdicts, read topic by topic and combined by tradition (core/agree).
// Each art reads a topic as it reads that topic's purpose (ArtModule.topics, src/arts/<id>/topics.ts):
// its grade becomes a score (Excellent +2, Good +1, Fair 0, Avoid −1, a ban −2 with a firm don't).
// With a purpose chosen, the purpose's own row is every art read for that purpose, and the
// purpose's topics are not read again; the other topics are read by their own purposes.
import { ARTS, ART_BASE } from '../../arts/registry.ts'
import type { ArtId } from '../../arts/ids.ts'
import { allAgree, combineRow, DAY_TOPICS, hasPurpose, overall, purposeBoost, purposeTopics, type ArtScore, type DayTopic, type Overall, type RowResult, type TraditionId } from '../../core/agree/index.ts'
import { isoOf } from '../../core/time/index.ts'
import { purposeById, type Purpose } from '../purposes.ts'
import type { GdPerson } from './person.ts'
import type { ArtDay, DayCtx, Grade } from './types.ts'

/** An art's grade on the −2 to +2 scale. A ban is −2 and a firm don't. */
const GRADE_SCORE: Record<Grade, number> = { Excellent: 2, Good: 1, Fair: 0, Avoid: -1 }

export const isBanned = (a: ArtDay) => a.score <= -99 || !!a.bans?.length

/** How much an art counts: half for a one-mood art, half when it leans on an unknown birth hour. */
export function artWeight(art: ArtId, person: GdPerson | null): { weight: number; half?: 'mood' | 'hour' } {
  const t = ARTS[art].topics
  if (t.day === 'mood') return { weight: 0.5, half: 'mood' }
  if (t.hour && person && !person.timeKnown) return { weight: 0.5, half: 'hour' }
  return { weight: 1 }
}

/** One art's verdict as a topic score. */
export function scoreOf(a: ArtDay, person: GdPerson | null): ArtScore {
  const banned = isBanned(a)
  const score = banned ? -2 : GRADE_SCORE[a.grade]
  const why = score > 0 ? a.reasons[0] : score < 0 ? (a.bans?.[0] ?? a.warnings[0]) : undefined
  return {
    art: a.art,
    tradition: ART_BASE[a.art].tradition,
    score,
    ...artWeight(a.art, person),
    ...(banned ? { firm: a.bans?.length ? a.bans : a.warnings.slice(0, 1) } : {}),
    ...(why ? { why } : {}),
  }
}

/** What the combine needs beyond the day: the user's own tradition. */
export interface AgreeOptions {
  own?: TraditionId | null
}

/** A day read topic by topic. */
export interface DayAgree {
  /** The purpose chosen, or null for "Any important matter" (no purpose). */
  purpose: Purpose | null
  /** With a purpose: every art read for it, as one row. */
  purposeRow: RowResult | null
  /** The topics the purpose rests on (none with no purpose). */
  purposeTopics: DayTopic[]
  /** The other topics (all seven with no purpose); filled by withTopics when not asked for at once. */
  topics: Partial<Record<DayTopic, RowResult>>
  /** With no purpose: the topics grouped and the overall result. */
  overall: Overall<DayTopic> | null
  /** The headline result: the purpose row, or the overall result. */
  head: RowResult
}

// Topic runs are kept per person, so the same day is not read twice for one topic.
const NOBODY = {}
const runs = new WeakMap<object, Map<string, ArtDay | null>>()
function run(art: ArtId, ctx: DayCtx, purpose: Purpose): ArtDay | null {
  let m = runs.get(ctx.person ?? NOBODY)
  if (!m) runs.set(ctx.person ?? NOBODY, (m = new Map()))
  const key = `${art}|${ctx.iso}|${purpose.id}|${ctx.place.timeZone}|${ctx.place.latitude}|${ctx.daytimeOnly}|${ctx.lang ?? 'en'}|${!!ctx.plain}`
  if (m.has(key)) return m.get(key)!
  if (m.size > 20_000) m.clear()
  let out: ArtDay | null
  try {
    out = ARTS[art].goodDays({ ...ctx, purpose })
  } catch {
    out = null // an art outside its date range
  }
  m.set(key, out)
  return out
}

/**
 * One topic for one day: each art read by the topic's purpose. A one-mood art keeps its verdict
 * for the purpose read (`base`); an art that cannot read the day (Zi Wei with no birth time) has no view.
 */
export function topicRow(topic: DayTopic, ctx: DayCtx, arts: readonly ArtId[], base: readonly ArtDay[], opts: AgreeOptions = {}): RowResult {
  const scores: ArtScore[] = []
  for (const id of arts) {
    const map = ARTS[id].topics.day
    const a = map === 'mood' ? base.find((x) => x.art === id) : run(id, ctx, purposeById(map[topic]) ?? ctx.purpose)
    if (a) scores.push(scoreOf(a, ctx.person))
  }
  return combineRow(scores, { own: opts.own })
}

/** The purpose's row: every art's verdict for the purpose, the traditions known for it counting double. */
export function purposeRow(arts: readonly ArtDay[], purpose: Purpose, person: GdPerson | null, opts: AgreeOptions = {}): RowResult {
  return combineRow(
    arts.map((a) => scoreOf(a, person)),
    { own: opts.own, boost: purposeBoost(purpose) },
  )
}

/**
 * A day read topic by topic. `arts` are the arts' verdicts for ctx.purpose (the Good days run).
 * With no purpose every topic is read at once, as the headline needs them; with a purpose only the
 * purpose's row is, unless `topics` is set (withTopics adds the rest later).
 */
export function dayAgree(ctx: DayCtx, arts: readonly ArtDay[], opts: AgreeOptions & { topics?: boolean } = {}): DayAgree {
  const ids = arts.map((a) => a.art)
  if (!hasPurpose(ctx.purpose)) {
    const topics: Partial<Record<DayTopic, RowResult>> = {}
    for (const t of DAY_TOPICS) topics[t] = topicRow(t, ctx, ids, arts, opts)
    const o = overall(topics, DAY_TOPICS, { own: opts.own })
    // The headline result is every art's general reading of the day ("Any important matter"); the
    // sentence comes from the topics. Averaging seven topics squeezes every day towards the middle,
    // so the topics alone would almost never give Good. A mostly split day stays Split.
    const general = combineRow(arts.map((a) => scoreOf(a, ctx.person)), { own: opts.own })
    const head = o.result.raw === 'split' ? o.result : general
    return { purpose: null, purposeRow: null, purposeTopics: [], topics, overall: { ...o, result: head }, head }
  }
  const row = purposeRow(arts, ctx.purpose, ctx.person, opts)
  const ag: DayAgree = { purpose: ctx.purpose, purposeRow: row, purposeTopics: purposeTopics(ctx.purpose), topics: {}, overall: null, head: row }
  return opts.topics ? withTopics(ag, ctx, arts, opts) : ag
}

/** The topics a purpose does not cover, added to a day read for a purpose. */
export function withTopics(ag: DayAgree, ctx: DayCtx, arts: readonly ArtDay[], opts: AgreeOptions = {}): DayAgree {
  if (!ag.purpose) return ag
  const ids = arts.map((a) => a.art)
  const topics: Partial<Record<DayTopic, RowResult>> = {}
  for (const t of DAY_TOPICS) if (!ag.purposeTopics.includes(t)) topics[t] = ag.topics[t] ?? topicRow(t, ctx, ids, arts, opts)
  return { ...ag, topics }
}

/** The topics left split once the purpose is settled: for the "split on love" line on Good days. */
export const splitTopics = (ag: DayAgree): DayTopic[] => DAY_TOPICS.filter((t) => ag.topics[t]?.verdict === 'split')

/** Which row of a day to look for agreement on: the purpose, or one topic. */
export type RowKey = 'purpose' | DayTopic

/** One row of one day, read on its own (for the nearest agreed day). */
export function rowOn(key: RowKey, ctx: DayCtx, arts: readonly ArtId[], opts: AgreeOptions = {}): RowResult | null {
  if (key === 'purpose') {
    if (!hasPurpose(ctx.purpose)) return dayAgree(ctx, arts.map((id) => run(id, ctx, ctx.purpose)).filter((a): a is ArtDay => !!a), opts).head
    const read = arts.map((id) => run(id, ctx, ctx.purpose)).filter((a): a is ArtDay => !!a)
    return read.length ? purposeRow(read, ctx.purpose, ctx.person, opts) : null
  }
  const base = arts.map((id) => (ARTS[id].topics.day === 'mood' ? run(id, ctx, ctx.purpose) : null)).filter((a): a is ArtDay => !!a)
  return topicRow(key, ctx, arts, base, opts)
}

/** How far ahead the nearest agreed day is looked for. */
export const NEAREST_DAYS = 60

/**
 * The nearest day after `ctx`'s day, within `days`, on which every tradition says yes for a row
 * (core/agree allAgree): the ISO date, or null.
 */
export function nearestAgreedDay(key: RowKey, ctx: DayCtx, arts: readonly ArtId[], opts: AgreeOptions = {}, days = NEAREST_DAYS): string | null {
  const t0 = Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day)
  for (let i = 1; i <= days; i++) {
    const t = new Date(t0 + i * 86_400_000)
    const date = { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }
    const iso = isoOf(date)
    if (allAgree(rowOn(key, { ...ctx, date, iso, weekday: t.getUTCDay() }, arts, opts))) return iso
  }
  return null
}
