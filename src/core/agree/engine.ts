// How the arts are combined (Po approved, 16 December 2026). Pure functions, no React.
//
// 1. Each art scores each topic from −2 to +2, or has no view, and names any firm don't.
// 2. Arts are averaged inside their tradition (Chinese, Korean, Thai & Indian, Western).
// 3. Traditions are averaged per topic, ×2 for those known for the purpose and ×2 for the
//    user's own tradition; a firm don't keeps the topic at Mixed or below.
// 4. The headline is the purpose's result, or with no purpose a sentence built from the topics.
// 5. A split is settled by the user's own tradition when one is set (except on Compatibility).
// See types.ts for the thresholds and HANDOVER "How the arts are combined".
import { CUT, TRADITIONS, VERDICT_RANK, WEIGHT, type ArtScore, type CombineOptions, type RowResult, type TraditionId, type TraditionView, type Verdict } from './types.ts'

const round2 = (n: number) => Math.round(n * 100) / 100
const clamp = (n: number) => Math.max(-2, Math.min(2, n))

/** The result a score stands for, before any split check. */
export function verdictOf(score: number): Verdict {
  return score >= CUT.veryGood ? 'veryGood' : score >= CUT.good ? 'good' : score <= CUT.avoid ? 'avoid' : 'mixed'
}

/** Strong views on both sides (+1 or more and −1 or less) that cancel out (score strictly between −0.5 and +0.5). */
export function isSplit(views: TraditionView[], score: number): boolean {
  return views.some((v) => v.score >= CUT.strong) && views.some((v) => v.score <= -CUT.strong) && score > CUT.avoid && score < CUT.good
}

/** Whether a tradition's score sits on a result's side. */
export function onSide(verdict: Verdict, score: number): boolean {
  if (verdict === 'veryGood' || verdict === 'good') return score >= CUT.good
  if (verdict === 'avoid') return score <= CUT.avoid
  return score > CUT.avoid && score < CUT.good
}

/** A firm don't keeps a result at Mixed or below: Very good, Good and Split become Mixed. */
export const capped = (v: Verdict): Verdict => (VERDICT_RANK[v] > VERDICT_RANK.mixed ? 'mixed' : v)

/** The traditions' views of one topic: each the weighted average of its arts with a view, in TRADITIONS order. */
export function traditionViews(arts: ArtScore[], opts: CombineOptions = {}): TraditionView[] {
  const out: TraditionView[] = []
  for (const t of TRADITIONS) {
    const mine = arts.filter((a) => a.tradition === t && a.score != null && a.weight > 0)
    if (!mine.length) continue
    const w = mine.reduce((s, a) => s + a.weight, 0)
    const score = clamp(mine.reduce((s, a) => s + a.weight * (a.score as number), 0) / w)
    const weight = (opts.boost?.includes(t) ? WEIGHT.purpose : 1) * (opts.own === t ? WEIGHT.own : 1)
    out.push({ tradition: t, score: round2(score), weight, arts: mine })
  }
  return out
}

/** For a split: who says yes and who says no, strongest first. */
function sidesOf(views: TraditionView[]): NonNullable<RowResult['sides']> {
  return {
    yes: views.filter((v) => v.score >= CUT.good).sort((a, b) => b.score - a.score),
    no: views.filter((v) => v.score <= CUT.avoid).sort((a, b) => a.score - b.score),
  }
}

/** One topic's result from every art's view of it. */
export function combineRow(arts: ArtScore[], opts: CombineOptions = {}): RowResult {
  const traditions = traditionViews(arts, opts)
  const firm = arts.flatMap((a) => (a.firm ?? []).map((text) => ({ art: a.art, text })))
  return resultOf(traditions, firm, opts)
}

/** The result from the traditions' views: split check, thresholds, the firm-don't cap and the user's tradition. */
export function resultOf(traditions: TraditionView[], firm: RowResult['firm'], opts: CombineOptions = {}): RowResult {
  if (!traditions.length) return { verdict: firm.length ? 'mixed' : null, raw: null, score: 0, traditions, agree: 0, total: 0, firm }
  const w = traditions.reduce((s, v) => s + v.weight, 0)
  const score = round2(traditions.reduce((s, v) => s + v.weight * v.score, 0) / w)
  const split = isSplit(traditions, score)
  const raw: Verdict = split ? 'split' : verdictOf(score)
  let verdict = raw
  let settledBy: TraditionId | undefined
  const own = opts.own ? traditions.find((v) => v.tradition === opts.own) : undefined
  if (split && own && opts.settle !== false) {
    verdict = verdictOf(own.score)
    settledBy = own.tradition
  }
  if (firm.length) verdict = capped(verdict)
  const agree = verdict === 'split' ? Math.max(sidesOf(traditions).yes.length, sidesOf(traditions).no.length) : traditions.filter((v) => onSide(verdict, v.score)).length
  return { verdict, raw, score, traditions, agree, total: traditions.length, firm, ...(split ? { sides: sidesOf(traditions) } : {}), ...(settledBy ? { settledBy } : {}) }
}

/** Every tradition with a view says yes (+0.5 or more), the result is Good or Very good, and no firm don't. */
export const allAgree = (r: RowResult | null | undefined): boolean =>
  !!r && (r.verdict === 'good' || r.verdict === 'veryGood') && !r.firm.length && r.total > 0 && r.traditions.every((v) => v.score >= CUT.good)

/** The first of a run of results (one per day, in order) where every tradition agrees; -1 if none. */
export function nearestAgreed(rows: readonly (RowResult | null | undefined)[]): number {
  return rows.findIndex(allAgree)
}

/** How a day or a month reads with no purpose: the topics in four groups, and one overall result. */
export interface Overall<K extends string> {
  /** Built from every topic with a view; Split only when most of them are split. */
  result: RowResult
  good: K[]
  split: K[]
  mixed: K[]
  avoid: K[]
  /** Topics no tradition reads. */
  none: K[]
}

/**
 * The overall result with no purpose. Each tradition's view is its average over the topics it
 * reads, the traditions are combined as for one topic, and a firm don't counts only when every
 * topic has one. The result is Split only when more than half the topics with a view are split.
 */
export function overall<K extends string>(rows: Partial<Record<K, RowResult>>, keys: readonly K[], opts: CombineOptions = {}): Overall<K> {
  const seen = keys.filter((k) => rows[k]?.verdict)
  const group = (f: (v: Verdict) => boolean) => seen.filter((k) => f(rows[k]!.verdict!))
  const out = {
    good: group((v) => v === 'good' || v === 'veryGood'),
    split: group((v) => v === 'split'),
    mixed: group((v) => v === 'mixed'),
    avoid: group((v) => v === 'avoid'),
    none: keys.filter((k) => !rows[k]?.verdict),
  }
  const views: TraditionView[] = []
  for (const t of TRADITIONS) {
    const own = seen.map((k) => rows[k]!.traditions.find((v) => v.tradition === t)).filter((v): v is TraditionView => !!v)
    if (!own.length) continue
    const weight = (opts.boost?.includes(t) ? WEIGHT.purpose : 1) * (opts.own === t ? WEIGHT.own : 1)
    views.push({ tradition: t, score: round2(own.reduce((s, v) => s + v.score, 0) / own.length), weight, arts: own.flatMap((v) => v.arts) })
  }
  const everyFirm = seen.length > 0 && seen.every((k) => rows[k]!.firm.length)
  const firm = everyFirm ? dedupe(seen.flatMap((k) => rows[k]!.firm)) : []
  let result = resultOf(views, firm, opts)
  const mostlySplit = seen.length > 0 && out.split.length * 2 > seen.length
  if (mostlySplit) {
    // Who says yes and who says no across the split topics.
    const tally = new Map<TraditionId, number>()
    for (const k of out.split) for (const v of rows[k]!.traditions) tally.set(v.tradition, (tally.get(v.tradition) ?? 0) + Math.sign(Math.round(v.score * 2)))
    const yes = views.filter((v) => (tally.get(v.tradition) ?? 0) > 0).sort((a, b) => b.score - a.score)
    const no = views.filter((v) => (tally.get(v.tradition) ?? 0) < 0).sort((a, b) => a.score - b.score)
    const own = opts.own ? views.find((v) => v.tradition === opts.own) : undefined
    const settle = own && opts.settle !== false
    const verdict: Verdict = settle ? (firm.length ? capped(verdictOf(own.score)) : verdictOf(own.score)) : firm.length ? 'mixed' : 'split'
    result = { ...result, verdict, raw: 'split', sides: { yes, no }, agree: Math.max(yes.length, no.length), ...(settle ? { settledBy: own.tradition } : {}) }
  }
  return { result, ...out }
}

const dedupe = (xs: RowResult['firm']) => xs.filter((x, i) => xs.findIndex((y) => y.art === x.art && y.text === x.text) === i)

/** A result as a three-step hour rating: good, fair or poor; a split hour is fair (and drawn half and half). */
export function slotRatingOf(v: Verdict | null): 'good' | 'fair' | 'poor' {
  return v === 'veryGood' || v === 'good' ? 'good' : v === 'avoid' ? 'poor' : 'fair'
}

/** An hour rating on the −2 to +2 scale: good +2, fair 0, poor −2. */
export const SLOT_SCORE = { good: 2, fair: 0, poor: -2 } as const

/** The tradition on each side of a split to offer as "Follow …" buttons: the strongest yes and the strongest no. */
export function followChoices(r: RowResult): TraditionId[] {
  if (!r.sides) return []
  return [r.sides.yes[0]?.tradition, r.sides.no[0]?.tradition].filter((t): t is TraditionId => !!t)
}
