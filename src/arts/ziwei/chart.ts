// Zi Wei Dou Shu 紫微斗數: the classical 三合 (San He) chart, as used by most modern software.
// The twelve palaces, the bureau, and the chart built from a birth (the stars themselves are
// placed in stars.ts, the flowing periods and days are in flow.ts). Pure functions; every
// position is a branch index with 子 = 0.
import { Solar } from 'lunar-typescript'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { naYinOf } from '../../chart/engine/chart.ts'
import { chartForArt } from '../../chart/engine/artTime.ts'
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import { pad2 } from '../../core/time/index.ts'
import { luCunPos, mod, placeStars, ziweiPos, type StarPlacement } from './stars.ts'

export type PalaceName = '命宮' | '兄弟' | '夫妻' | '子女' | '財帛' | '疾厄' | '遷移' | '交友' | '官祿' | '田宅' | '福德' | '父母'
/** Palace names in order from 命宮, laid out anticlockwise (falling branch order). */
export const PALACE_NAMES: PalaceName[] = ['命宮', '兄弟', '夫妻', '子女', '財帛', '疾厄', '遷移', '交友', '官祿', '田宅', '福德', '父母']

export interface ZiweiPalace {
  branch: Branch
  /** 0 = 子 … 11 = 亥 */
  pos: number
  stem: Stem
  name: PalaceName
  /** 0 = 命宮, 1 = 兄弟 … */
  order: number
  isBody: boolean
  stars: StarPlacement[]
  /** 長生十二神 (the life-stage cycle of the bureau). */
  changsheng?: string
  /** 博士十二神 (the cycle that starts at 祿存). */
  boshi?: string
  /** Ten-year period (大限), nominal ages. */
  decade?: { start: number; end: number; index: number }
  /** Nominal ages whose minor period (小限) falls here. */
  ages?: number[]
}

export interface Bureau {
  n: 2 | 3 | 4 | 5 | 6
  name: string
  en: string
}

export interface ZiweiInput {
  yearStem: Stem
  yearBranch: Branch
  /** Lunar month as written (1 to 12), and whether it is a leap month. */
  lunarMonth: number
  isLeap: boolean
  lunarDay: number
  hourBranch: Branch
  gender: 'male' | 'female'
  lunarYear: number
}

export interface ZiweiChart {
  input: ZiweiInput
  /** Month used for the stars (a leap month's second half counts as the next month). */
  monthUsed: number
  ming: number
  body: number
  bureau: Bureau
  ziwei: number
  tianfu: number
  /** Indexed by branch (0 = 子). */
  palaces: ZiweiPalace[]
  /** Ten-year periods run clockwise (陽男陰女) or anticlockwise. */
  forward: boolean
  mingZhu: string
  shenZhu: string
  /** The birth moment details shown in the centre box. */
  birth?: { solar: string; clock: string; lunarText: string; time: string; sunTime?: string }
  notes: string[]
  /** The same notes as facts, so each language can word them. */
  noteFacts: ZiweiNote[]
}

/** A note on how a birth near a boundary was counted. */
export type ZiweiNote = { kind: 'leap'; month: number; first: boolean } | { kind: 'zi'; nextDay: boolean }

/** The English wording of a note (kept here because the chart stores it). */
export const noteText = (n: ZiweiNote): string =>
  n.kind === 'leap'
    ? `Born in a leap month (閏${n.month}月): ${n.first ? 'days 1 to 15 count as that month' : 'days 16 onward count as the next month'}.`
    : n.nextDay
      ? 'Born after 23:00: counted as the 子 hour of the next lunar day (the app setting).'
      : 'Born after 23:00: counted as the 子 hour of the same lunar day (the app setting).'

const B = (b: Branch) => BRANCHES.indexOf(b)
const S = (s: Stem) => STEMS.indexOf(s)

// ---------------------------------------------------------------- tables

const TIGER_STEM: Stem[] = ['丙', '戊', '庚', '壬', '甲'] // stem of 寅 by year stem (五虎遁)

const BUREAU: Record<string, Bureau> = {
  水: { n: 2, name: '水二局', en: 'Water 2' },
  木: { n: 3, name: '木三局', en: 'Wood 3' },
  金: { n: 4, name: '金四局', en: 'Metal 4' },
  土: { n: 5, name: '土五局', en: 'Earth 5' },
  火: { n: 6, name: '火六局', en: 'Fire 6' },
}

const MING_ZHU: Record<Branch, string> = { 子: '貪狼', 丑: '巨門', 寅: '祿存', 卯: '文曲', 辰: '廉貞', 巳: '武曲', 午: '破軍', 未: '武曲', 申: '廉貞', 酉: '文曲', 戌: '祿存', 亥: '巨門' }
const SHEN_ZHU: Record<Branch, string> = { 子: '火星', 丑: '天相', 寅: '天梁', 卯: '天同', 辰: '文昌', 巳: '天機', 午: '火星', 未: '天相', 申: '天梁', 酉: '天同', 戌: '文昌', 亥: '天機' }

export const CHANGSHENG = ['長生', '沐浴', '冠帶', '臨官', '帝旺', '衰', '病', '死', '墓', '絕', '胎', '養']
const CS_START: Record<number, Branch> = { 2: '申', 3: '亥', 4: '巳', 5: '申', 6: '寅' }
export const BOSHI = ['博士', '力士', '青龍', '小耗', '將軍', '奏書', '飛廉', '喜神', '病符', '大耗', '伏兵', '官府']

/** Stem of the palace in a branch, by year stem (五虎遁). */
export function palaceStem(yearStem: Stem, pos: number): Stem {
  return STEMS[mod(S(TIGER_STEM[S(yearStem) % 5]) + mod(pos - 2), 10)]
}

export function bureauOf(stem: Stem, branch: Branch): Bureau {
  const ny = naYinOf(stem + branch)
  return BUREAU[ny.charAt(ny.length - 1)]
}

/** Month counted for the stars: a leap month's days 1 to 15 count as that month, days 16 on as the next. */
export function fixedMonth(month: number, isLeap: boolean, day: number): number {
  return isLeap && day > 15 ? (month % 12) + 1 : month
}

/** Palaces of the three-sided-four-square (三方四正) of a position: itself, the two trines and the opposite. */
export const sanFang = (p: number) => [p, mod(p + 4), mod(p - 4), mod(p + 6)]

// ---------------------------------------------------------------- the chart

export function buildZiwei(input: ZiweiInput): ZiweiChart {
  const noteFacts: ZiweiNote[] = []
  const m = fixedMonth(input.lunarMonth, input.isLeap, input.lunarDay)
  if (input.isLeap) noteFacts.push({ kind: 'leap', month: input.lunarMonth, first: m === input.lunarMonth })
  const notes = noteFacts.map(noteText)
  const mi = m - 1
  const h = B(input.hourBranch)
  const d = input.lunarDay
  const Y = B(input.yearBranch)

  const ming = mod(2 + mi - h)
  const body = mod(2 + mi + h)
  const mingStem = palaceStem(input.yearStem, ming)
  const bureau = bureauOf(mingStem, BRANCHES[ming])
  const zw = ziweiPos(d, bureau.n)
  const tf = mod(4 - zw)

  const stars = placeStars({ yearStem: input.yearStem, yearBranch: input.yearBranch, month: m, hourBranch: input.hourBranch, lunarDay: d, ming, body, ziwei: zw, tianfu: tf })
  const lu = luCunPos(input.yearStem)
  const g = Y % 4 // 0 申子辰, 1 巳酉丑, 2 寅午戌, 3 亥卯未

  // direction: yang-year man or yin-year woman go clockwise
  const yangYear = Y % 2 === 0
  const forward = (input.gender === 'male') === yangYear

  const palaces: ZiweiPalace[] = BRANCHES.map((branch, pos) => {
    const order = mod(ming - pos)
    return { branch, pos, stem: palaceStem(input.yearStem, pos), name: PALACE_NAMES[order], order, isBody: pos === body, stars: stars[pos] }
  })

  const csStart = B(CS_START[bureau.n])
  for (let i = 0; i < 12; i++) {
    palaces[mod(csStart + (forward ? i : -i))].changsheng = CHANGSHENG[i]
    palaces[mod(lu + (forward ? i : -i))].boshi = BOSHI[i]
    const p = palaces[mod(ming + (forward ? i : -i))]
    p.decade = { start: bureau.n + 10 * i, end: bureau.n + 10 * i + 9, index: i }
  }
  // 小限: starts at 辰 (寅午戌), 戌 (申子辰), 未 (巳酉丑) or 丑 (亥卯未); men clockwise, women anticlockwise
  const start = [10, 7, 4, 1][g]
  for (let i = 0; i < 12; i++) {
    const p = palaces[mod(start + (input.gender === 'male' ? i : -i))]
    p.ages = Array.from({ length: 10 }, (_, j) => 12 * j + i + 1)
  }

  return {
    input,
    monthUsed: m,
    ming,
    body,
    bureau,
    ziwei: zw,
    tianfu: tf,
    palaces,
    forward,
    mingZhu: MING_ZHU[BRANCHES[ming]],
    shenZhu: SHEN_ZHU[input.yearBranch],
    notes,
    noteFacts,
  }
}

const HOUR_BRANCH = (hour: number): Branch => BRANCHES[Math.floor((hour + 1) / 2) % 12]

export interface LunarDate {
  year: number
  month: number
  day: number
  isLeap: boolean
  yearStem: Stem
  yearBranch: Branch
}

export function lunarOf(y: number, m: number, d: number): LunarDate {
  const l = Solar.fromYmd(y, m, d).getLunar()
  return {
    year: l.getYear(),
    month: Math.abs(l.getMonth()),
    day: l.getDay(),
    isLeap: l.getMonth() < 0,
    yearStem: l.getYearGan() as Stem,
    yearBranch: l.getYearZhi() as Branch,
  }
}

export const lunarText = (l: LunarDate) => `${l.yearStem}${l.yearBranch} year, ${l.isLeap ? 'leap ' : ''}month ${l.month}, day ${l.day}`

/** Builds the chart from the app's birth chart. Null when the birth time is unknown. */
export function ziweiChart(bazi: ChartResult): ZiweiChart | null {
  if (!bazi.input.time) return null
  // Zi Wei can count sun time and the 23:00 hour differently from Bazi (Birth details).
  const chart = chartForArt(bazi, 'ziwei')
  const u = chart.usedLocalTime
  // The hour from 23:00 is 子; with the next-day rule it also moves the date on (as for the Bazi day pillar).
  let date = { year: u.year, month: u.month, day: u.day }
  if (u.hour === 23 && chart.input.ziHourRule === 'next-day') {
    const n = Solar.fromYmd(u.year, u.month, u.day).next(1)
    date = { year: n.getYear(), month: n.getMonth(), day: n.getDay() }
  }
  const l = lunarOf(date.year, date.month, date.day)
  const c = buildZiwei({
    yearStem: l.yearStem,
    yearBranch: l.yearBranch,
    lunarMonth: l.month,
    isLeap: l.isLeap,
    lunarDay: l.day,
    hourBranch: HOUR_BRANCH(u.hour),
    gender: chart.input.gender,
    lunarYear: l.year,
  })
  const t = bazi.input.time
  c.birth = {
    solar: `${chart.input.date.year}-${pad2(chart.input.date.month)}-${pad2(chart.input.date.day)}`,
    clock: `${pad2(t.hour)}:${pad2(t.minute)}${chart.solarCorrectionMinutes ? ` (sun time ${pad2(u.hour)}:${pad2(u.minute)})` : ''}`,
    lunarText: lunarText(l),
    time: `${pad2(t.hour)}:${pad2(t.minute)}`,
    sunTime: chart.solarCorrectionMinutes ? `${pad2(u.hour)}:${pad2(u.minute)}` : undefined,
  }
  if (u.hour === 23) {
    const n: ZiweiNote = { kind: 'zi', nextDay: chart.input.ziHourRule === 'next-day' }
    c.noteFacts.push(n)
    c.notes.push(noteText(n))
  }
  return c
}

// ---------------------------------------------------------------- looking things up

export const starPos = (c: ZiweiChart, name: string): number => c.palaces.findIndex((p) => p.stars.some((s) => s.name === name))
export const palaceOf = (c: ZiweiChart, name: PalaceName): ZiweiPalace => c.palaces.find((p) => p.name === name)!
export const mainStarsAt = (c: ZiweiChart, pos: number) => c.palaces[mod(pos)].stars.filter((s) => s.kind === 'main')
