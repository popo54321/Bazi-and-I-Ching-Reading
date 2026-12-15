// Good-day finder (擇日): ranks days for a purpose using the almanac, then the
// person's own chart (useful elements and clashes), and picks the best hours.
import { Solar } from 'lunar-typescript'
import { BRANCH_INFO, STEM_INFO, type Branch, type Stem } from '../shared/ganzhi'
import type { SimplePillar, StrengthResult } from '../shared/analysis'
import { assessPillar, type Verdict } from '../shared/flow'
import { SIX_CLASH, pairKey } from './interactions'
import { almanacFor, enActivity, type Almanac, type AlmanacHour } from './almanac'
import type { Purpose } from './purposes'
export { PURPOSES, PURPOSE_GROUPS, ruleId, forPurpose, purposeById, type Purpose, type PurposeGroup } from './purposes'

export interface HourPick {
  hour: AlmanacHour
  score: number
  reasons: string[]
}

export interface GoodDay {
  date: string
  weekday: string
  stem: Stem
  branch: Branch
  score: number
  grade: 'Excellent' | 'Good' | 'Fair' | 'Avoid'
  reasons: string[]
  warnings: string[]
  personal?: Verdict
  hours: HourPick[]
  almanac: Almanac
}

export interface FindOptions {
  purpose: Purpose
  from: { year: number; month: number; day: number }
  days: number
  chart?: { pillars: SimplePillar[]; strength: StrengthResult }
  weekdaysOnly?: boolean
  weekendsOnly?: boolean
  /** Only suggest hours from 07:00 to 21:00 (default true). */
  daytimeOnly?: boolean
}

const DAYTIME: Branch[] = ['辰', '巳', '午', '未', '申', '酉', '戌']

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function clashes(a: Branch, b: Branch) {
  return SIX_CLASH.has(pairKey(a, b))
}

export function rateDay(a: Almanac, stem: Stem, branch: Branch, opts: FindOptions): Omit<GoodDay, 'date' | 'weekday' | 'almanac'> {
  const { purpose, chart } = opts
  let score = 0
  const reasons: string[] = []
  const warnings: string[] = []
  let blocked = false

  if (a.yi.includes('诸事不宜')) {
    blocked = true
    warnings.push('The almanac marks this day "nothing is suitable".')
  }
  const hit = purpose.terms.filter((t) => a.yi.includes(t))
  const bad = purpose.terms.filter((t) => a.ji.includes(t))
  if (purpose.terms.length) {
    if (hit.length) {
      score += hit[0] === purpose.terms[0] ? 4 : 3
      reasons.push(`Almanac says suitable for ${hit.map(enActivity).join(', ')}.`)
    } else score -= 1
    if (bad.length) {
      blocked = true
      warnings.push(`Almanac says avoid ${bad.map(enActivity).join(', ')}.`)
    }
  }
  if (a.yellowPath) {
    score += 2
    reasons.push(`Yellow Path day (${a.god}).`)
  } else {
    score -= 1
    warnings.push(`Black Path day (${a.god}).`)
  }
  if (a.officerGood === true) {
    score += 1
    reasons.push(`Officer ${a.officer} ${a.officerEn} is a good officer.`)
  } else if (a.officerGood === false) {
    score -= 2
    warnings.push(`Officer ${a.officer} ${a.officerEn} is unfavourable for new starts.`)
  }
  if (a.mansionLucky) {
    score += 1
    reasons.push(`Lucky mansion ${a.mansion}.`)
  }

  let personal: Verdict | undefined
  if (chart) {
    const day = chart.pillars.find((p) => p.key === 'day')!
    const year = chart.pillars.find((p) => p.key === 'year')!
    if (clashes(branch, day.branch)) {
      blocked = true
      warnings.push(`The day branch ${branch} clashes your day branch ${day.branch} (your own 破日).`)
    }
    if (clashes(branch, year.branch)) {
      score -= 3
      warnings.push(`The day branch ${branch} clashes your year branch ${year.branch} (your animal).`)
    }
    const f = assessPillar(stem, branch, chart.pillars, chart.strength)
    personal = f.verdict
    score += f.score
    if (f.verdict === 'favourable') reasons.push(`Good for you: ${f.notes.filter((n) => n.includes('favourable') && !n.includes('unfavourable')).join(', ')}.`)
    if (f.verdict === 'challenging') warnings.push(`Weak for your chart: ${f.notes.join(', ')}.`)
    for (const r of f.relations)
      if (r.tone === 'harmony' && r.with.includes('day')) reasons.push(`${r.zh} with your day pillar (${r.detail}).`)
    if (purpose.helps?.length) {
      const g = [f.stemTenGod, f.branchTenGod]
      const role = (t: string) => (/[正偏]财/.test(t) ? 'Wealth' : /[食伤]/.test(t) ? 'Output' : /[官杀]/.test(t) ? 'Influence' : /印/.test(t) ? 'Resource' : 'Companion')
      const helpers = g.filter((t) => purpose.helps!.includes(role(t)))
      if (helpers.length) {
        score += helpers.length * 0.5
        reasons.push(`The day's Ten Gods bring ${[...new Set(helpers.map(role))].join(' and ')}, which helps this purpose.`)
      }
    }
  }

  const grade: GoodDay['grade'] = blocked ? 'Avoid' : score >= 7 ? 'Excellent' : score >= 4 ? 'Good' : score >= 1 ? 'Fair' : 'Avoid'
  const hours = bestHours(a, purpose, chart, opts.daytimeOnly ?? true)
  return { stem, branch, score: blocked ? -99 : Math.round(score * 10) / 10, grade, reasons, warnings, personal, hours }
}

export function bestHours(a: Almanac, purpose: Purpose, chart?: FindOptions['chart'], daytimeOnly = true): HourPick[] {
  const picks: HourPick[] = []
  for (const h of a.hours) {
    if (daytimeOnly && !DAYTIME.includes(h.branch)) continue
    const reasons: string[] = []
    let score = 0
    if (h.lucky) {
      score += 2
      reasons.push(`Yellow Path hour (${h.god})`)
    } else score -= 1
    // An hour whose branch clashes the day's own branch breaks the day (日破時).
    if (h.branch === a.clashBranch) score -= 2
    const fits = purpose.terms.filter((t) => h.yi.includes(t))
    if (fits.length) {
      score += 1
      reasons.push(`suits ${fits.map(enActivity).join(', ')}`)
    }
    if (purpose.terms.some((t) => h.ji.includes(t))) score -= 2
    if (chart) {
      const day = chart.pillars.find((p) => p.key === 'day')!
      if (clashes(h.branch, day.branch)) continue
      const el = BRANCH_INFO[h.branch].element
      const sEl = STEM_INFO[h.stem].element
      if (chart.strength.favourable.includes(el)) {
        score += 1
        reasons.push(`${el} hour helps you`)
      }
      if (chart.strength.favourable.includes(sEl)) score += 0.5
      if (chart.strength.unfavourable.includes(el)) score -= 0.5
    }
    if (score >= 2) picks.push({ hour: h, score, reasons })
  }
  return picks.sort((x, y) => y.score - x.score).slice(0, 3)
}

export function findGoodDays(opts: FindOptions): GoodDay[] {
  const out: GoodDay[] = []
  let s = Solar.fromYmd(opts.from.year, opts.from.month, opts.from.day)
  for (let i = 0; i < opts.days; i++, s = s.next(1)) {
    const wd = WEEKDAYS[s.getWeek()]
    const weekend = wd === 'Sat' || wd === 'Sun'
    if ((opts.weekdaysOnly && weekend) || (opts.weekendsOnly && !weekend)) continue
    const l = s.getLunar()
    const stem = l.getDayGan() as Stem
    const branch = l.getDayZhi() as Branch
    const a = almanacFor(s.getYear(), s.getMonth(), s.getDay())
    out.push({ date: a.date, weekday: wd, almanac: a, ...rateDay(a, stem, branch, opts) })
  }
  return out
}
