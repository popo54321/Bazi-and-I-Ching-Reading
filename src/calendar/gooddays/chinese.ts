// Chinese 擇日: the existing finder (almanac plus the Bazi chart), shaped as an ArtDay,
// with the day broken into its twelve double hours (時辰), each rated by its hour god
// (黃道 / 黑道), the almanac's hour lists and, with a chart, clashes and useful elements.
import { CLASH_USE, godUse } from './hourUse'
import type { Tr } from '../../i18n/lang'
import { Solar, type Lunar } from 'lunar-typescript'
import { almanacFor, type Almanac, type AlmanacHour } from '../almanac'
import { rateDay, type FindOptions, type Purpose } from '../goodDays'
import type { Role } from '../purposes'
import { SIX_CLASH, pairKey, BRANCHES, BRANCH_INFO, STEM_INFO, type Branch, type Stem } from '../../core/ganzhi'
import { assessPillar } from '../../shared/flow'
import type { ArtDay, DayCtx, SlotRating, TimeSlot } from './types'
import { gdWords } from './wordSet'
import type { ChineseDayFacts, GoodDaysWords } from './words'
export { HOUR_GOD_EN } from './words'

/** One piece of a double hour inside the civil day. */
export interface HourPiece {
  branch: Branch
  from: number
  to: number
  /** -1 the unit began the evening before, 1 it runs on past midnight (the late 子 hour), 0 wholly inside the day. */
  part: -1 | 0 | 1
}

/**
 * The twelve double hours laid over the civil day, 子 first. `shift` moves every boundary
 * by that many minutes (0 gives the clock hours 23:00–01:00, 01:00–03:00 …). The unit that
 * crosses midnight comes back as two pieces, one at each end.
 */
export function doubleHours(shift = 0): HourPiece[] {
  const out: HourPiece[] = []
  for (let k = -2; k <= 13; k++) {
    const start = k * 120 - 60 + shift
    const from = Math.max(0, start)
    const to = Math.min(1440, start + 120)
    if (to <= from) continue
    out.push({ branch: BRANCHES[((k % 12) + 12) % 12], from, to, part: start < 0 ? -1 : start + 120 > 1440 ? 1 : 0 })
  }
  return out
}

const clashes = (a: Branch, b: Branch) => SIX_CLASH.has(pairKey(a, b))

/**
 * One hour rated by exactly the points bestHours (goodDays.ts) gives it, so the hours the
 * day's best time names always come out good; the rest are fair or poor.
 */
function rateHour(h: AlmanacHour, dayClash: Branch, purpose: Purpose, chart: FindOptions['chart'], w: GoodDaysWords['chinese'], semi: (xs: string[]) => string): { rating: SlotRating; note: string; use?: Tr } {
  const use = h.branch === dayClash ? CLASH_USE : godUse(h.god)
  const notes: string[] = [w.pathHour(h.lucky, h.god)]
  let score = h.lucky ? 2 : -1
  let poor = false
  if (h.branch === dayClash) {
    score -= 2
    notes.push(w.clashDay)
  }
  const fits = purpose.terms.filter((t) => h.yi.includes(t))
  if (fits.length) {
    score += 1
    notes.push(w.suits(fits))
  }
  const against = purpose.terms.filter((t) => h.ji.includes(t))
  if (against.length) {
    score -= 2
    poor = true
    notes.push(w.avoid(against))
  } else if (h.ji.includes('诸事不宜')) {
    poor = true
    notes.push(w.nothing)
  }
  if (chart) {
    const day = chart.pillars.find((p) => p.key === 'day')!
    const year = chart.pillars.find((p) => p.key === 'year')!
    if (clashes(h.branch, day.branch)) return { rating: 'poor', note: semi([...notes, w.clashMyDay(day.branch)]), use }
    const el = BRANCH_INFO[h.branch].element
    if (chart.strength.favourable.includes(el)) {
      score += 1
      notes.push(w.elHelps(el))
    }
    if (chart.strength.favourable.includes(STEM_INFO[h.stem].element)) score += 0.5
    if (chart.strength.unfavourable.includes(el)) {
      score -= 0.5
      notes.push(w.elWeak(el))
    }
    if (clashes(h.branch, year.branch)) notes.push(w.clashMyYear(year.branch))
  }
  const rating: SlotRating = score >= 2 ? 'good' : poor || score < 0 ? 'poor' : 'fair'
  return { rating, note: semi(notes), use }
}

function chineseSlots(a: Almanac, l: Lunar, ctx: DayCtx, chart: FindOptions['chart'], words: GoodDaysWords): TimeSlot[] {
  // The late 子 hour (23:00–24:00) as the almanac counts it: the first hour of the next day,
  // with the next day's hour stem and hour god.
  const t = l.getTimes()[12]
  const late: AlmanacHour = { stem: t.getGan() as Stem, branch: '子', range: '23:00–24:00', lucky: t.getTianShenLuck() === '吉', god: t.getTianShen(), clashes: t.getChong() as Branch, yi: t.getYi(), ji: t.getJi() }
  const nextClash = BRANCHES[(BRANCHES.indexOf(l.getDayZhi() as Branch) + 7) % 12]
  return doubleHours(0).map((p) => {
    const h = p.part === 1 ? late : a.hours.find((x) => x.branch === p.branch)!
    const r = rateHour(h, p.part === 1 ? nextClash : a.clashBranch, ctx.purpose, chart, words.chinese, words.semi)
    return { from: p.from, to: p.to, rating: r.rating, label: words.chinese.hourLabel(h.stem, h.branch, p.part), note: r.note, use: r.use }
  })
}

/** The almanac's verdict on the day as facts (the same checks rateDay in goodDays.ts makes), for languages that word it themselves. */
function dayFacts(a: Almanac, stem: Stem, branch: Branch, purpose: Purpose, chart: FindOptions['chart']): ChineseDayFacts {
  const f: ChineseDayFacts = {
    nothing: a.yi.includes('诸事不宜'),
    suits: purpose.terms.length ? purpose.terms.filter((t) => a.yi.includes(t)) : [],
    avoid: purpose.terms.length ? purpose.terms.filter((t) => a.ji.includes(t)) : [],
    yellow: a.yellowPath,
    god: a.god,
    officer: a.officer,
    officerEn: a.officerEn,
    officerGood: a.officerGood,
    mansion: a.mansionLucky ? a.mansion : null,
  }
  if (chart) {
    const day = chart.pillars.find((p) => p.key === 'day')!
    const year = chart.pillars.find((p) => p.key === 'year')!
    const pf = assessPillar(stem, branch, chart.pillars, chart.strength)
    const notes: NonNullable<ChineseDayFacts['person']>['notes'] = []
    for (const [what, el] of [['stem', pf.stemElement], ['branch', pf.branchElement]] as const) {
      if (chart.strength.favourable.includes(el)) notes.push({ kind: 'el', what, el, good: true })
      else if (chart.strength.unfavourable.includes(el)) notes.push({ kind: 'el', what, el, good: false })
    }
    for (const r of pf.relations) if (r.type === 'clash') notes.push({ kind: 'clash', with: r.with, zh: r.zh })
    const role = (t: string): Role => (/[正偏]财/.test(t) ? 'Wealth' : /[食伤]/.test(t) ? 'Output' : /[官杀]/.test(t) ? 'Influence' : /印/.test(t) ? 'Resource' : 'Companion')
    const helpers = purpose.helps?.length ? [pf.stemTenGod, pf.branchTenGod].filter((t) => purpose.helps!.includes(role(t))) : []
    f.person = {
      day: day.branch,
      year: year.branch,
      clashDay: clashes(branch, day.branch),
      clashYear: clashes(branch, year.branch),
      verdict: pf.verdict,
      notes,
      harmony: pf.relations.filter((r) => r.tone === 'harmony' && r.with.includes('day')).map((r) => ({ zh: r.zh, detail: r.detail })),
      helps: [...new Set(helpers.map(role))],
    }
  }
  return f
}

export function chineseDay(ctx: DayCtx): ArtDay {
  const words = gdWords(ctx.lang, ctx.plain)
  const w = words.chinese
  const { year, month, day } = ctx.date
  const l = Solar.fromYmd(year, month, day).getLunar()
  const a = almanacFor(year, month, day)
  const chart = ctx.person ? { pillars: ctx.person.pillars, strength: ctx.person.strength } : undefined
  const stem = l.getDayGan() as Stem
  const branch = l.getDayZhi() as Branch
  const r = rateDay(a, stem, branch, {
    purpose: ctx.purpose,
    from: ctx.date,
    days: 1,
    chart,
    daytimeOnly: ctx.daytimeOnly,
  })
  // The reasons bestHours (goodDays.ts) gives each hour, as facts.
  const why = (h: AlmanacHour) => {
    const el = BRANCH_INFO[h.branch].element
    return w.bestWhy({ lucky: h.lucky, god: h.god, fits: ctx.purpose.terms.filter((t) => h.yi.includes(t)), el: chart?.strength.favourable.includes(el) ? el : undefined })
  }
  const best = r.hours.length ? words.semi(r.hours.map((h) => w.best(h.hour.range, `${h.hour.stem}${h.hour.branch}`, why(h.hour)))) : undefined
  const own = w.day(dayFacts(a, stem, branch, ctx.purpose, chart))
  // The finder leaves out days scoring under 1; here only a day it rules out, or a clearly poor one, is Avoid.
  const grade = r.grade === 'Avoid' && r.score > -2 ? 'Fair' : r.grade
  return {
    art: 'bazi',
    score: r.score,
    grade,
    // The plain screen words leave the day pillar out (it shows under the almanac details instead).
    reasons: [w.dayPillar(`${r.stem}${r.branch}`), ...(own ? own.reasons : r.reasons)].filter(Boolean),
    warnings: own ? own.warnings : r.warnings,
    best,
    slots: chineseSlots(a, l, ctx, chart, words),
    slotsNote: w.slotsNote(!!chart),
    almanac: a,
  }
}
