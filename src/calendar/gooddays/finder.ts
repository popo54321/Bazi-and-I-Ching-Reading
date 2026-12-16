// The Good days finder for one art or all of them together.
import type { Lang } from '../../i18n/lang'
import type { Purpose } from '../goodDays'
import { chineseDay } from './chinese'
import { flyingStarsDay } from './flyingstars'
import { japaneseDay } from './japanese'
import { koreanDay } from './korean'
import { numerologyDay } from './numerology'
import type { GdPerson } from './person'
import { thaiDay } from './thai'
import { ART_ORDER, GRADE_POINTS, round1, type ArtDay, type ArtId, type DayCtx, type Grade, type Place, type YMD } from './types'
import { vedicDay } from './vedic'
import { isoOf } from '../../core/time'
import { westernDay } from './western'
import { ziweiDay } from './ziwei'

const SCORERS: Record<ArtId, (ctx: DayCtx) => ArtDay | null> = {
  bazi: chineseDay,
  thai: thaiDay,
  western: westernDay,
  ninestar: japaneseDay,
  saju: koreanDay,
  numerology: numerologyDay,
  flyingstars: flyingStarsDay,
  ziwei: ziweiDay,
  vedic: vedicDay,
}

export function artDay(art: ArtId, ctx: DayCtx): ArtDay | null {
  try {
    return SCORERS[art](ctx)
  } catch {
    return null // an art outside its date range
  }
}

export interface FinderOptions {
  purpose: Purpose
  from: YMD
  days: number
  person: GdPerson | null
  place: Place
  weekdaysOnly?: boolean
  weekendsOnly?: boolean
  /** Only suggest times between 07:00 and 21:00 (default true). */
  daytimeOnly?: boolean
  /** The language of the reasons, notes and labels (default English). Calendar files and Export keep English. */
  lang?: Lang
  /** Plain words for the Good days screen (term.ts); calendar files and Export leave it off. */
  plain?: boolean
}

export interface DayResult {
  date: YMD
  iso: string
  weekday: number
  arts: ArtDay[]
  /** Arts that call the day Good or Excellent. */
  agree: number
  /** Arts that call it Avoid. */
  against: number
  score: number
  grade: Grade
}

/** Overall verdict of several arts: by how many agree, less how many say avoid. */
export function combine(arts: ArtDay[]): Pick<DayResult, 'agree' | 'against' | 'score' | 'grade'> {
  if (arts.length === 1) {
    const a = arts[0]
    return { agree: a.grade === 'Good' || a.grade === 'Excellent' ? 1 : 0, against: a.grade === 'Avoid' ? 1 : 0, score: a.score, grade: a.grade }
  }
  const n = arts.length
  const agree = arts.filter((a) => a.grade === 'Good' || a.grade === 'Excellent').length
  const against = arts.filter((a) => a.grade === 'Avoid').length
  const points = arts.reduce((s, a) => s + GRADE_POINTS[a.grade], 0)
  const net = agree - against
  const grade: Grade = agree >= Math.ceil((2 * n) / 3) && against <= 1 ? 'Excellent' : net >= n / 3 ? 'Good' : net >= 0 ? 'Fair' : 'Avoid'
  return { agree, against, score: round1(net + points / 100), grade }
}

export function findDays(arts: ArtId[], opts: FinderOptions): DayResult[] {
  const out: DayResult[] = []
  const t0 = Date.UTC(opts.from.year, opts.from.month - 1, opts.from.day)
  const list = ART_ORDER.filter((a) => arts.includes(a))
  for (let i = 0; i < opts.days; i++) {
    const t = new Date(t0 + i * 86_400_000)
    const date = { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }
    const weekday = t.getUTCDay()
    const weekend = weekday === 0 || weekday === 6
    if ((opts.weekdaysOnly && weekend) || (opts.weekendsOnly && !weekend)) continue
    const ctx: DayCtx = { date, iso: isoOf(date), weekday, purpose: opts.purpose, person: opts.person, place: opts.place, daytimeOnly: opts.daytimeOnly ?? true, lang: opts.lang, plain: opts.plain }
    const results = list.map((a) => artDay(a, ctx)).filter((x): x is ArtDay => !!x)
    if (!results.length) continue
    out.push({ date, iso: ctx.iso, weekday, arts: results, ...combine(results) })
  }
  return out
}

/** Days ranked best first, leaving out those graded Avoid. */
export const rankDays = (days: DayResult[]) => days.filter((d) => d.grade !== 'Avoid').sort((a, b) => b.score - a.score || a.iso.localeCompare(b.iso))
