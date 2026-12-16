// Zi Wei Dou Shu 紫微斗數: the classical 三合 (San He) chart, as used by most
// modern software. Pure functions; every position is a branch index with 子 = 0.
import { Lunar, Solar } from 'lunar-typescript'
import type { ChartResult } from '../../chart/engine/chart'
import { naYinOf } from '../../chart/engine/chart'
import { chartForArt } from '../../chart/engine/artTime'
import { BRANCHES, STEMS, type Branch, type Stem } from '../../shared/ganzhi'

export type MainStar = '紫微' | '天機' | '太陽' | '武曲' | '天同' | '廉貞' | '天府' | '太陰' | '貪狼' | '巨門' | '天相' | '天梁' | '七殺' | '破軍'
export const MAIN_STARS: MainStar[] = ['紫微', '天機', '太陽', '武曲', '天同', '廉貞', '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍']
export type LuckyStar = '左輔' | '右弼' | '文昌' | '文曲' | '天魁' | '天鉞'
export const LUCKY_STARS: LuckyStar[] = ['左輔', '右弼', '文昌', '文曲', '天魁', '天鉞']
export type MaleficStar = '擎羊' | '陀羅' | '火星' | '鈴星' | '地空' | '地劫'
export const MALEFIC_STARS: MaleficStar[] = ['擎羊', '陀羅', '火星', '鈴星', '地空', '地劫']

export type StarKind = 'main' | 'lucky' | 'malefic' | 'lu' | 'horse' | 'minor'
export type Brightness = '廟' | '旺' | '得' | '利' | '平' | '不' | '陷'
export type Hua = '祿' | '權' | '科' | '忌'
export const HUAS: Hua[] = ['祿', '權', '科', '忌']

export interface StarPlacement {
  name: string
  kind: StarKind
  brightness?: Brightness
  /** Birth-year transformation (生年四化). */
  hua?: Hua
}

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

export const mod = (n: number, m = 12) => ((n % m) + m) % m
const B = (b: Branch) => BRANCHES.indexOf(b)
const S = (s: Stem) => STEMS.indexOf(s)
const BR = (...xs: Branch[]) => xs.map(B)

// ---------------------------------------------------------------- tables

/** 四化 by stem: 祿, 權, 科, 忌. 庚 follows the most common table (陽武陰同). */
export const SIHUA: Record<Stem, [string, string, string, string]> = {
  甲: ['廉貞', '破軍', '武曲', '太陽'],
  乙: ['天機', '天梁', '紫微', '太陰'],
  丙: ['天同', '天機', '文昌', '廉貞'],
  丁: ['太陰', '天同', '天機', '巨門'],
  戊: ['貪狼', '太陰', '右弼', '天機'],
  己: ['武曲', '貪狼', '天梁', '文曲'],
  庚: ['太陽', '武曲', '太陰', '天同'],
  辛: ['巨門', '太陽', '文曲', '文昌'],
  壬: ['天梁', '紫微', '左輔', '武曲'],
  癸: ['破軍', '巨門', '太陰', '貪狼'],
}

/** Brightness by branch, listed from 寅 (寅 卯 辰 巳 午 未 申 酉 戌 亥 子 丑). '' = not rated. */
const BRIGHT_FROM_YIN: Record<string, string> = {
  紫微: '旺旺得旺廟廟旺旺得旺平廟',
  天機: '得旺利平廟陷得旺利平廟陷',
  太陽: '旺廟旺旺旺得得平不陷陷不',
  武曲: '得利廟平旺廟得利廟平旺廟',
  天同: '利平平廟陷不旺平平廟旺不',
  廉貞: '廟平利陷平利廟平利陷平利',
  天府: '廟得廟得旺廟得旺廟得廟廟',
  太陰: '旺陷陷陷不不利旺旺廟廟廟',
  貪狼: '平利廟陷旺廟平利廟陷旺廟',
  巨門: '廟廟陷旺旺不廟廟陷旺旺不',
  天相: '廟陷得得廟得廟陷得得廟廟',
  天梁: '廟廟廟陷廟旺陷得廟陷廟旺',
  七殺: '廟旺廟平旺廟廟旺廟平旺廟',
  破軍: '得陷旺平廟旺得陷旺平廟旺',
  文昌: '陷利得廟陷利得廟陷利得廟',
  文曲: '平旺得廟陷旺得廟陷旺得廟',
  火星: '廟利陷得廟利陷得廟利陷得',
  鈴星: '廟利陷得廟利陷得廟利陷得',
  擎羊: '-陷廟-陷廟-陷廟-陷廟',
  陀羅: '陷-廟陷-廟陷-廟陷-廟',
}

export function brightness(star: string, pos: number): Brightness | undefined {
  const t = BRIGHT_FROM_YIN[star]
  if (!t) return undefined
  const c = [...t][mod(pos - 2)]
  return c === '-' ? undefined : (c as Brightness)
}

const LU_CUN: Branch[] = ['寅', '卯', '巳', '午', '巳', '午', '申', '酉', '亥', '子']
const KUI_YUE: [Branch, Branch][] = [
  ['丑', '未'], ['子', '申'], ['亥', '酉'], ['亥', '酉'], ['丑', '未'],
  ['子', '申'], ['丑', '未'], ['午', '寅'], ['卯', '巳'], ['卯', '巳'],
]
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

/** Position of 紫微 from the lunar day and bureau number (起紫微訣). */
export function ziweiPos(day: number, n: number): number {
  let x = 0
  while ((day + x) % n !== 0) x++
  const q = (day + x) / n
  return mod(2 + q - 1 + (x % 2 === 1 ? -x : x))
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
  const ys = S(input.yearStem)

  const ming = mod(2 + mi - h)
  const body = mod(2 + mi + h)
  const mingStem = palaceStem(input.yearStem, ming)
  const bureau = bureauOf(mingStem, BRANCHES[ming])
  const zw = ziweiPos(d, bureau.n)
  const tf = mod(4 - zw)

  const stars: StarPlacement[][] = Array.from({ length: 12 }, () => [])
  const add = (pos: number, name: string, kind: StarKind) => stars[mod(pos)].push({ name, kind })

  // 14 main stars
  ;[['紫微', 0], ['天機', -1], ['太陽', -3], ['武曲', -4], ['天同', -5], ['廉貞', -8]].forEach(([n, o]) => add(zw + (o as number), n as string, 'main'))
  ;[['天府', 0], ['太陰', 1], ['貪狼', 2], ['巨門', 3], ['天相', 4], ['天梁', 5], ['七殺', 6], ['破軍', 10]].forEach(([n, o]) => add(tf + (o as number), n as string, 'main'))

  // six lucky stars
  add(4 + mi, '左輔', 'lucky')
  add(10 - mi, '右弼', 'lucky')
  add(10 - h, '文昌', 'lucky')
  add(4 + h, '文曲', 'lucky')
  const [kui, yue] = KUI_YUE[ys]
  add(B(kui), '天魁', 'lucky')
  add(B(yue), '天鉞', 'lucky')

  // 祿存, 擎羊, 陀羅, 天馬
  const lu = B(LU_CUN[ys])
  add(lu, '祿存', 'lu')
  add(lu + 1, '擎羊', 'malefic')
  add(lu - 1, '陀羅', 'malefic')
  add([2, 11, 8, 5][Y % 4], '天馬', 'horse')

  // 火星, 鈴星 (by year branch group, counted forward by hour)
  const g = Y % 4 // 0 申子辰, 1 巳酉丑, 2 寅午戌, 3 亥卯未
  const [huo, ling] = [[2, 10], [3, 10], [1, 3], [9, 10]][g]
  add(huo + h, '火星', 'malefic')
  add(ling + h, '鈴星', 'malefic')
  add(11 - h, '地空', 'malefic')
  add(11 + h, '地劫', 'malefic')

  // common minor stars (雜曜)
  const minor = (pos: number, name: string) => add(pos, name, 'minor')
  minor(3 - Y, '紅鸞')
  minor(9 - Y, '天喜')
  minor(9 + mi, '天刑')
  minor(1 + mi, '天姚')
  minor(BR('申', '戌', '子', '寅', '辰', '午')[Math.floor(mi / 2)], '解神')
  minor(BR('巳', '申', '寅', '亥')[mi % 4], '天巫')
  minor(BR('戌', '巳', '辰', '寅', '未', '卯', '亥', '未', '寅', '午', '戌', '寅')[mi], '天月')
  minor(BR('寅', '子', '戌', '申', '午', '辰')[mi % 6], '陰煞')
  const zuo = 4 + mi
  const you = 10 - mi
  minor(zuo + d - 1, '三台')
  minor(you - (d - 1), '八座')
  minor(10 - h + d - 2, '恩光')
  minor(4 + h + d - 2, '天貴')
  minor(6 + h, '台輔')
  minor(2 + h, '封誥')
  minor(BR('未', '辰', '巳', '寅', '卯', '酉', '亥', '酉', '戌', '午')[ys], '天官')
  minor(BR('酉', '申', '子', '亥', '卯', '寅', '午', '巳', '午', '巳')[ys], '天福')
  minor(BR('巳', '午', '子', '巳', '午', '申', '寅', '午', '酉', '亥')[ys], '天廚')
  minor(6 - Y, '天哭')
  minor(6 + Y, '天虛')
  minor(4 + Y, '龍池')
  minor(10 - Y, '鳳閣')
  const gu = [2, 2, 5, 5, 5, 8, 8, 8, 11, 11, 11, 2][Y] // 亥子丑 寅, 寅卯辰 巳, 巳午未 申, 申酉戌 亥
  minor(gu, '孤辰')
  minor(gu - 4, '寡宿')
  const hgxc: Record<number, [number, number]> = { 0: [4, 9], 1: [1, 6], 2: [10, 3], 3: [7, 0] } // by Y % 4: 申子辰, 巳酉丑, 寅午戌, 亥卯未
  minor(hgxc[g][0], '華蓋')
  minor(hgxc[g][1], '咸池')
  minor(ming + Y, '天才')
  minor(body + Y, '天壽')
  minor(BR('巳', '丑', '酉')[Y % 3], '破碎')
  minor(BR('申', '酉', '戌', '巳', '午', '未', '寅', '卯', '辰', '亥', '子', '丑')[Y], '蜚廉')
  minor(9 + Y, '天德')
  minor(5 + Y, '月德')
  minor(Y + 1, '天空')
  minor(BR('申', '午', '辰', '寅', '子')[ys % 5], '截路')
  minor(BR('酉', '未', '巳', '卯', '丑')[ys % 5], '空亡')
  let xun = mod(Y + 10 - ys)
  if (xun % 2 !== Y % 2) xun = mod(xun + 1)
  minor(xun, '旬空')
  minor(ming + 5, '天傷') // 交友 palace
  minor(ming + 7, '天使') // 疾厄 palace

  // brightness and birth-year transformations
  const hua = SIHUA[input.yearStem]
  stars.forEach((list, pos) =>
    list.forEach((s) => {
      s.brightness = brightness(s.name, pos)
      const k = hua.indexOf(s.name)
      if (k >= 0) s.hua = HUAS[k]
    }),
  )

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

// ---------------------------------------------------------------- from the app's chart

const HOUR_BRANCH = (hour: number): Branch => BRANCHES[Math.floor((hour + 1) / 2) % 12]
const pad = (n: number) => String(n).padStart(2, '0')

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
    solar: `${chart.input.date.year}-${pad(chart.input.date.month)}-${pad(chart.input.date.day)}`,
    clock: `${pad(t.hour)}:${pad(t.minute)}${chart.solarCorrectionMinutes ? ` (sun time ${pad(u.hour)}:${pad(u.minute)})` : ''}`,
    lunarText: lunarText(l),
    time: `${pad(t.hour)}:${pad(t.minute)}`,
    sunTime: chart.solarCorrectionMinutes ? `${pad(u.hour)}:${pad(u.minute)}` : undefined,
  }
  if (u.hour === 23) {
    const n: ZiweiNote = { kind: 'zi', nextDay: chart.input.ziHourRule === 'next-day' }
    c.noteFacts.push(n)
    c.notes.push(noteText(n))
  }
  return c
}

// ---------------------------------------------------------------- timing

export const starPos = (c: ZiweiChart, name: string): number => c.palaces.findIndex((p) => p.stars.some((s) => s.name === name))
export const palaceOf = (c: ZiweiChart, name: PalaceName): ZiweiPalace => c.palaces.find((p) => p.name === name)!
export const mainStarsAt = (c: ZiweiChart, pos: number) => c.palaces[mod(pos)].stars.filter((s) => s.kind === 'main')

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
  const n = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return Array.from({ length: n }, (_, i) => flowDay(c, year, month, i + 1))
}

/** The lunar year in force on a Gregorian date. */
export const lunarYearOn = (y: number, m: number, d: number) => lunarOf(y, m, d).year
