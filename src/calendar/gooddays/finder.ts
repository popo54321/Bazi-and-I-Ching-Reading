// The Good days finder for one art or all of them together.
import type { Lang } from '../../i18n/lang.ts'
import type { Purpose } from '../purposes.ts'
import type { GdPerson } from './person.ts'
import { ART_ORDER, round1, type ArtDay, type DayCtx, type Grade, type Place, type YMD } from './types.ts'
import { isoOf } from '../../core/time/index.ts'
import { combineRow, VERDICT_RANK, type RowResult, type TraditionId, type Verdict } from '../../core/agree/index.ts'
import { ARTS } from '../../arts/registry.ts'
import type { ArtId } from '../../arts/types.ts'
import { dayAgree, scoreOf, type DayAgree } from './agree.ts'

export function artDay(art: ArtId, ctx: DayCtx): ArtDay | null {
  try {
    return ARTS[art].goodDays(ctx)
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
  /** The user's own tradition (the Good days and Today screens); null or missing weighs them all the same. */
  own?: TraditionId | null
  /** Read every topic of every day, not only the purpose (the purpose's topics are never read twice). */
  topics?: boolean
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
  /** One art: its own score. Several: the result's rank × 10 plus the combined score, for sorting. */
  score: number
  grade: Grade
  /** Several arts: the day read topic by topic and combined by tradition (core/agree). */
  together?: DayAgree
}

/** A combined result as a grade, for the calendar file, Export and the colours: Split and Mixed are Fair. */
export const GRADE_OF: Record<Verdict, Grade> = { veryGood: 'Excellent', good: 'Good', split: 'Fair', mixed: 'Fair', avoid: 'Avoid' }

/** The grade and the sort score of a combined result. */
export function gradeOfRow(r: RowResult): Pick<DayResult, 'score' | 'grade'> {
  if (!r.verdict) return { score: 10, grade: 'Fair' }
  return { score: round1(VERDICT_RANK[r.verdict] * 10 + r.score), grade: GRADE_OF[r.verdict] }
}

/**
 * Overall verdict of the arts for a day. One art: its own grade and score. Several: the arts read
 * topic by topic and combined by tradition (core/agree); the grade is the headline's.
 */
export function combine(arts: ArtDay[], ctx?: DayCtx, opts: Pick<FinderOptions, 'own' | 'topics'> = {}): Pick<DayResult, 'agree' | 'against' | 'score' | 'grade' | 'together'> {
  const agree = arts.filter((a) => a.grade === 'Good' || a.grade === 'Excellent').length
  const against = arts.filter((a) => a.grade === 'Avoid').length
  if (arts.length === 1) return { agree, against, score: arts[0].score, grade: arts[0].grade }
  // Without a day (tests, and callers with grades alone): the grades combined as one row, no purpose weights.
  if (!ctx) return { agree, against, ...gradeOfRow(combineRow(arts.map((a) => scoreOf(a, null)), { own: opts.own })) }
  const together = dayAgree(ctx, arts, opts)
  return { agree, against, ...gradeOfRow(together.head), together }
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
    out.push({ date, iso: ctx.iso, weekday, arts: results, ...combine(results, ctx, opts) })
  }
  return out
}

/** Days ranked best first, leaving out those graded Avoid. */
export const rankDays = (days: DayResult[]) => days.filter((d) => d.grade !== 'Avoid').sort((a, b) => b.score - a.score || a.iso.localeCompare(b.iso))
