// Zi Wei Dou Shu 紫微斗數: timing. The 四化 a stem brings, the periods in force in a lunar year
// (大限, 小限, 流年), the 流月 palace by the 斗君 rule, and each day's 流日 palace and tone.
import { Lunar, Solar } from 'lunar-typescript'
import { BRANCHES, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import { daysInMonth } from '../../core/time/index.ts'
import { fixedMonth, lunarOf, palaceOf, sanFang, starPos, type LunarDate, type PalaceName, type ZiweiChart } from './chart.ts'
import { HUAS, SIHUA, mod, type Hua } from './stars.ts'

const B = (b: Branch) => BRANCHES.indexOf(b)

export interface HuaPlace {
  hua: Hua
  star: string
  /** Natal palace the star sits in (-1 if the star is not in the chart). */
  pos: number
}

export function huaOf(c: ZiweiChart, stem: Stem): HuaPlace[] {
  return SIHUA[stem].map((star, i) => ({ hua: HUAS[i], star, pos: starPos(c, star) }))
}

export interface Period {
  /** Nominal (Chinese) age: 1 in the lunar year of birth. */
  age: number
  lunarYear: number
  yearStem: Stem
  yearBranch: Branch
  /** 大限 palace; childhood periods before the first decade use the 童限 rule. */
  decade?: { pos: number; childhood: boolean; start?: number; end?: number }
  /** 小限 palace. */
  minor?: number
  /** 流年 palace (the palace in the year's branch). */
  year: number
  yearHua: HuaPlace[]
}

const CHILDHOOD: PalaceName[] = ['命宮', '財帛', '疾厄', '夫妻', '福德', '官祿']

/** The periods in force in a given lunar year. */
export function periodFor(c: ZiweiChart, lunarYear: number): Period {
  const age = lunarYear - c.input.lunarYear + 1
  const gz = Lunar.fromYmd(lunarYear, 1, 1).getYearInGanZhi()
  const yearStem = gz[0] as Stem
  const yearBranch = gz[1] as Branch
  let decade: Period['decade']
  const p = c.palaces.find((x) => x.decade && age >= x.decade.start && age <= x.decade.end)
  if (p) decade = { pos: p.pos, childhood: false, start: p.decade!.start, end: p.decade!.end }
  else if (age >= 1 && age <= 6) decade = { pos: palaceOf(c, CHILDHOOD[age - 1]).pos, childhood: true }
  const minor = c.palaces.find((x) => x.ages?.includes(age))?.pos
  return { age, lunarYear, yearStem, yearBranch, decade, minor, year: B(yearBranch), yearHua: huaOf(c, yearStem) }
}

/** The 流月 palace for a lunar month in a year whose branch is given (斗君 method). */
export function monthPalace(c: ZiweiChart, yearBranch: Branch, lunarMonth: number, isLeap = false, day = 1): number {
  const cm = fixedMonth(lunarMonth, isLeap, day)
  return mod(B(yearBranch) - c.monthUsed + B(c.input.hourBranch) + cm)
}

export interface FlowDay {
  date: { year: number; month: number; day: number }
  lunar: LunarDate
  dayStem: Stem
  dayBranch: Branch
  /** 流年, 流月 and 流日 palaces. */
  yearPos: number
  monthPos: number
  dayPos: number
  hua: HuaPlace[]
  score: number
  feel: 'good' | 'caution' | 'neutral'
  reasons: string[]
  /** The same reasons as facts, so each language can word them. */
  why: DayReason[]
}

/** Why a day is marked good or difficult. */
export type DayReason =
  | { kind: 'lu-in' | 'lu-near' | 'ji-in' | 'ji-near'; star: string }
  | { kind: 'hua-in'; hua: '權' | '科'; star: string }
  | { kind: 'ji-ming' }
  | { kind: 'lucky' | 'harsh'; stars: string[] }

/** The English wording of a day reason. */
export function dayReasonText(r: DayReason): string {
  switch (r.kind) {
    case 'lu-in':
      return `the day's 化祿 (gain) lands on ${r.star} in the day's own palace`
    case 'lu-near':
      return `the day's 化祿 (gain) on ${r.star} supports the day's palace`
    case 'hua-in':
      return `化${r.hua} (${r.hua === '權' ? 'authority' : 'recognition'}) on ${r.star} sits in the day's palace`
    case 'ji-in':
      return `the day's 化忌 (obstacle) lands on ${r.star} in the day's own palace`
    case 'ji-near':
      return `the day's 化忌 (obstacle) on ${r.star} presses on the day's palace`
    case 'ji-ming':
      return `化忌 also touches your natal 命宮 (Life palace)`
    case 'lucky':
      return `helpful stars (${r.stars.join(' ')}) sit in the day's palace`
    case 'harsh':
      return `harsh stars (${r.stars.join(' ')}) sit in the day's palace`
  }
}

const LUCKY_SET = new Set<string>(['左輔', '右弼', '文昌', '文曲', '天魁', '天鉞', '祿存'])
const HARSH_SET = new Set<string>(['擎羊', '陀羅', '火星', '鈴星', '地空', '地劫'])

export function flowDay(c: ZiweiChart, y: number, m: number, d: number): FlowDay {
  const lunar = lunarOf(y, m, d)
  const sl = Solar.fromYmd(y, m, d).getLunar()
  const dayStem = sl.getDayGan() as Stem
  const dayBranch = sl.getDayZhi() as Branch
  const yearPos = B(lunar.yearBranch)
  const monthPos = monthPalace(c, lunar.yearBranch, lunar.month, lunar.isLeap, lunar.day)
  const dayPos = mod(monthPos + lunar.day - 1)
  const hua = huaOf(c, dayStem)
  const tri = sanFang(dayPos)
  let score = 0
  const why: DayReason[] = []
  const at = (h: Hua) => hua.find((x) => x.hua === h)!
  const lu = at('祿')
  const ji = at('忌')
  if (lu.pos === dayPos) {
    score += 2
    why.push({ kind: 'lu-in', star: lu.star })
  } else if (tri.includes(lu.pos)) {
    score += 1
    why.push({ kind: 'lu-near', star: lu.star })
  }
  for (const h of ['權', '科'] as Hua[]) {
    const x = at(h)
    if (x.pos === dayPos) {
      score += 1
      why.push({ kind: 'hua-in', hua: h as '權' | '科', star: x.star })
    }
  }
  if (ji.pos === dayPos) {
    score -= 2
    why.push({ kind: 'ji-in', star: ji.star })
  } else if (tri.includes(ji.pos)) {
    score -= 1
    why.push({ kind: 'ji-near', star: ji.star })
  }
  if (ji.pos === c.ming) {
    score -= 1
    why.push({ kind: 'ji-ming' })
  }
  const here = c.palaces[dayPos].stars
  if (here.some((s) => LUCKY_SET.has(s.name))) {
    score += 1
    why.push({ kind: 'lucky', stars: here.filter((s) => LUCKY_SET.has(s.name)).map((s) => s.name) })
  }
  const harsh = here.filter((s) => HARSH_SET.has(s.name))
  if (harsh.length >= 2 || (harsh.length === 1 && !here.some((s) => s.kind === 'main'))) {
    score -= 1
    why.push({ kind: 'harsh', stars: harsh.map((s) => s.name) })
  }
  return {
    date: { year: y, month: m, day: d },
    lunar,
    dayStem,
    dayBranch,
    yearPos,
    monthPos,
    dayPos,
    hua,
    score,
    feel: score >= 2 ? 'good' : score <= -2 ? 'caution' : 'neutral',
    reasons: why.map(dayReasonText),
    why,
  }
}

export function flowMonth(c: ZiweiChart, year: number, month: number): FlowDay[] {
  const n = daysInMonth(year, month)
  return Array.from({ length: n }, (_, i) => flowDay(c, year, month, i + 1))
}

/** The lunar year in force on a Gregorian date. */
export const lunarYearOn = (y: number, m: number, d: number) => lunarOf(y, m, d).year
