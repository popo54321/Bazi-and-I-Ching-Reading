// Good-day finder (擇日): ranks days for a purpose using the almanac, then the
// person's own chart (useful elements and clashes), and picks the best hours.
import { Solar } from 'lunar-typescript'
import { BRANCH_INFO, STEM_INFO, type Branch, type Stem } from '../shared/ganzhi'
import type { SimplePillar, StrengthResult } from '../shared/analysis'
import { assessPillar, type Verdict } from '../shared/flow'
import { SIX_CLASH, pairKey } from './interactions'
import { almanacFor, enActivity, type Almanac, type AlmanacHour } from './almanac'

export interface Purpose {
  id: string
  en: string
  th: string
  /** Almanac activities that mean "suitable" for this purpose; the first is the main one. */
  terms: string[]
  /** Bazi side: which Ten Gods roles help this purpose. */
  helps?: ('Wealth' | 'Output' | 'Influence' | 'Resource' | 'Companion')[]
}

export const PURPOSES: Purpose[] = [
  { id: 'any', en: 'Any important matter', th: 'เรื่องสำคัญทั่วไป', terms: [] },
  { id: 'wedding', en: 'Wedding', th: 'แต่งงาน', terms: ['嫁娶'], helps: ['Wealth', 'Influence'] },
  { id: 'engagement', en: 'Engagement or proposal', th: 'หมั้น / ขอแต่งงาน', terms: ['订盟', '纳采', '订婚'], helps: ['Wealth', 'Influence'] },
  { id: 'business', en: 'Opening a business or shop', th: 'เปิดกิจการ / เปิดร้าน', terms: ['开市', '纳财', '挂匾'], helps: ['Wealth', 'Output'] },
  { id: 'contract', en: 'Signing a contract or deal', th: 'เซ็นสัญญา / ตกลงธุรกิจ', terms: ['立券', '交易'], helps: ['Wealth', 'Influence'] },
  { id: 'money', en: 'Receiving money, investing, asking for a raise', th: 'รับเงิน / ลงทุน / ขอขึ้นเงินเดือน', terms: ['纳财', '求财'], helps: ['Wealth'] },
  { id: 'move', en: 'Moving house', th: 'ย้ายบ้าน', terms: ['入宅', '移徙'], helps: ['Resource'] },
  { id: 'property', en: 'Buying property or a car', th: 'ซื้อบ้าน / ซื้อรถ', terms: ['置产', '交易', '立券'], helps: ['Wealth', 'Resource'] },
  { id: 'renovation', en: 'Renovation or building work', th: 'ซ่อมแซม / ก่อสร้าง', terms: ['修造', '动土', '起基'], helps: ['Resource'] },
  { id: 'travel', en: 'Travel or a business trip', th: 'เดินทาง', terms: ['出行'], helps: ['Output', 'Wealth'] },
  { id: 'job', en: 'Starting a new job or post', th: 'เริ่มงานใหม่ / รับตำแหน่ง', terms: ['赴任', '上任'], helps: ['Influence', 'Resource'] },
  { id: 'interview', en: 'Job interview or meeting important people', th: 'สัมภาษณ์งาน / พบผู้ใหญ่', terms: ['见贵', '会亲友'], helps: ['Influence', 'Resource'] },
  { id: 'launch', en: 'Launching a product or campaign', th: 'เปิดตัวสินค้า / แคมเปญ', terms: ['开市', '交易'], helps: ['Output', 'Wealth'] },
  { id: 'study', en: 'Starting a course or exam', th: 'เริ่มเรียน / สอบ', terms: ['入学', '习艺'], helps: ['Resource', 'Output'] },
  { id: 'medical', en: 'Medical treatment or surgery', th: 'รักษาตัว / ผ่าตัด', terms: ['求医', '治病', '针灸'], helps: ['Resource'] },
  { id: 'bed', en: 'Placing a new bed', th: 'ตั้งเตียงใหม่', terms: ['安床'] },
  { id: 'haircut', en: 'Haircut', th: 'ตัดผม', terms: ['理发'] },
  { id: 'prayer', en: 'Prayers, offerings, temple visit', th: 'ไหว้พระ / ทำบุญ', terms: ['祭祀', '祈福'], helps: ['Resource'] },
  { id: 'planting', en: 'Planting or gardening', th: 'ปลูกต้นไม้', terms: ['栽种'] },
  { id: 'pets', en: 'Bringing home a pet', th: 'รับสัตว์เลี้ยง', terms: ['纳畜'] },
  { id: 'lawsuit', en: 'Legal matters', th: 'เรื่องกฎหมาย / คดีความ', terms: ['词讼'], helps: ['Influence'] },
  { id: 'funeral', en: 'Funeral or burial', th: 'งานศพ / ฝังศพ', terms: ['安葬', '入殓'] },
]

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
        reasons.push(`Brings ${[...new Set(helpers.map(role))].join(' and ')} energy, which suits this purpose.`)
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
