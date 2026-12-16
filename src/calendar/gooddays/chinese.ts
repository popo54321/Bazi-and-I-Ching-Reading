// Chinese 擇日: the existing finder (almanac plus the Bazi chart), shaped as an ArtDay,
// with the day broken into its twelve double hours (時辰), each rated by its hour god
// (黃道 / 黑道), the almanac's hour lists and, with a chart, clashes and useful elements.
import { CLASH_USE, godUse } from './hourUse'
import type { Tr } from '../../i18n/lang'
import { Solar, type Lunar } from 'lunar-typescript'
import { almanacFor, enActivity, type Almanac, type AlmanacHour } from '../almanac'
import { rateDay, type FindOptions, type Purpose } from '../goodDays'
import { SIX_CLASH, pairKey } from '../interactions'
import { BRANCHES, BRANCH_INFO, STEM_INFO, type Branch, type Stem } from '../../shared/ganzhi'
import type { ArtDay, DayCtx, SlotRating, TimeSlot } from './types'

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

/** English for the twelve hour gods (lunar-typescript gives simplified forms). */
export const HOUR_GOD_EN: Record<string, string> = {
  青龙: 'Green Dragon', 明堂: 'Bright Hall', 金匮: 'Golden Coffer', 天德: 'Heavenly Virtue', 玉堂: 'Jade Hall', 司命: 'Life Keeper',
  天刑: 'Heavenly Punishment', 朱雀: 'Red Bird', 白虎: 'White Tiger', 天牢: 'Heavenly Prison', 玄武: 'Black Tortoise', 勾陈: 'Hooked Array',
}

const clashes = (a: Branch, b: Branch) => SIX_CLASH.has(pairKey(a, b))

/**
 * One hour rated by exactly the points bestHours (goodDays.ts) gives it, so the hours the
 * day's best time names always come out good; the rest are fair or poor.
 */
function rateHour(h: AlmanacHour, dayClash: Branch, purpose: Purpose, chart: FindOptions['chart']): { rating: SlotRating; note: string; use?: Tr } {
  const use = h.branch === dayClash ? CLASH_USE : godUse(h.god)
  const notes: string[] = [`${h.lucky ? 'Yellow' : 'Black'} Path hour, ${h.god} ${HOUR_GOD_EN[h.god] ?? ''}`.trim()]
  let score = h.lucky ? 2 : -1
  let poor = false
  if (h.branch === dayClash) {
    score -= 2
    notes.push('clashes the day (日破)')
  }
  const fits = purpose.terms.filter((t) => h.yi.includes(t))
  if (fits.length) {
    score += 1
    notes.push(`suits ${fits.map(enActivity).join(', ').toLowerCase()}`)
  }
  const against = purpose.terms.filter((t) => h.ji.includes(t))
  if (against.length) {
    score -= 2
    poor = true
    notes.push(`almanac says avoid ${against.map(enActivity).join(', ').toLowerCase()}`)
  } else if (h.ji.includes('诸事不宜')) {
    poor = true
    notes.push('almanac: nothing suitable')
  }
  if (chart) {
    const day = chart.pillars.find((p) => p.key === 'day')!
    const year = chart.pillars.find((p) => p.key === 'year')!
    if (clashes(h.branch, day.branch)) return { rating: 'poor', note: [...notes, `clashes your day branch ${day.branch}`].join('; '), use }
    const el = BRANCH_INFO[h.branch].element
    if (chart.strength.favourable.includes(el)) {
      score += 1
      notes.push(`${el} hour helps you`)
    }
    if (chart.strength.favourable.includes(STEM_INFO[h.stem].element)) score += 0.5
    if (chart.strength.unfavourable.includes(el)) {
      score -= 0.5
      notes.push(`${el} is weak for you`)
    }
    if (clashes(h.branch, year.branch)) notes.push(`clashes your year branch ${year.branch}`)
  }
  const rating: SlotRating = score >= 2 ? 'good' : poor || score < 0 ? 'poor' : 'fair'
  return { rating, note: notes.join('; '), use }
}

function chineseSlots(a: Almanac, l: Lunar, ctx: DayCtx, chart: FindOptions['chart']): TimeSlot[] {
  // The late 子 hour (23:00–24:00) as the almanac counts it: the first hour of the next day,
  // with the next day's hour stem and hour god.
  const t = l.getTimes()[12]
  const late: AlmanacHour = { stem: t.getGan() as Stem, branch: '子', range: '23:00–24:00', lucky: t.getTianShenLuck() === '吉', god: t.getTianShen(), clashes: t.getChong() as Branch, yi: t.getYi(), ji: t.getJi() }
  const nextClash = BRANCHES[(BRANCHES.indexOf(l.getDayZhi() as Branch) + 7) % 12]
  return doubleHours(0).map((p) => {
    const h = p.part === 1 ? late : a.hours.find((x) => x.branch === p.branch)!
    const r = rateHour(h, p.part === 1 ? nextClash : a.clashBranch, ctx.purpose, chart)
    const name = `${h.stem}${h.branch} ${BRANCH_INFO[h.branch].animal} hour`
    const label = p.part === 1 ? `${name} (late 子, counted with the next day)` : p.branch === '子' ? `${name} (early 子)` : name
    return { from: p.from, to: p.to, rating: r.rating, label, note: r.note, use: r.use }
  })
}

export function chineseDay(ctx: DayCtx): ArtDay {
  const { year, month, day } = ctx.date
  const l = Solar.fromYmd(year, month, day).getLunar()
  const a = almanacFor(year, month, day)
  const chart = ctx.person ? { pillars: ctx.person.pillars, strength: ctx.person.strength } : undefined
  const r = rateDay(a, l.getDayGan() as Stem, l.getDayZhi() as Branch, {
    purpose: ctx.purpose,
    from: ctx.date,
    days: 1,
    chart,
    daytimeOnly: ctx.daytimeOnly,
  })
  const best = r.hours.length ? r.hours.map((h) => `${h.hour.range} (${h.hour.stem}${h.hour.branch} hour${h.reasons.length ? `: ${h.reasons.join(', ')}` : ''})`).join('; ') : undefined
  // The finder leaves out days scoring under 1; here only a day it rules out, or a clearly poor one, is Avoid.
  const grade = r.grade === 'Avoid' && r.score > -2 ? 'Fair' : r.grade
  return {
    art: 'bazi',
    score: r.score,
    grade,
    reasons: [`Day pillar ${r.stem}${r.branch}.`, ...r.reasons],
    warnings: r.warnings,
    best,
    slots: chineseSlots(a, l, ctx, chart),
    slotsNote: `The day's twelve Chinese double hours (clock time), rated by the hour god (Yellow or Black Path), the almanac's lists for each hour${chart ? ' and your Bazi chart' : ''}.`,
    almanac: a,
  }
}
