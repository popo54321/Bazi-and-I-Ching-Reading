// Zi Wei Dou Shu 紫微斗數: the stars. Their names and kinds, the 四化 and brightness tables, and
// where each star falls in a chart (三合 school, as used by most modern software). Pure
// functions; every position is a branch index with 子 = 0. chart.ts builds the palaces from these.
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'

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

/** A branch position counted round the twelve (or round m). */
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

/** Position of 祿存 by year stem (where the 博士 cycle starts). */
export const luCunPos = (yearStem: Stem): number => B(LU_CUN[S(yearStem)])

/** Position of 紫微 from the lunar day and bureau number (起紫微訣). */
export function ziweiPos(day: number, n: number): number {
  let x = 0
  while ((day + x) % n !== 0) x++
  const q = (day + x) / n
  return mod(2 + q - 1 + (x % 2 === 1 ? -x : x))
}

// ---------------------------------------------------------------- placing the stars

/** What the stars are placed by: the counted month and the birth hour, day, year and the chart's key palaces. */
export interface StarInput {
  yearStem: Stem
  yearBranch: Branch
  /** The month counted for the stars (1 to 12). */
  month: number
  hourBranch: Branch
  lunarDay: number
  ming: number
  body: number
  /** Positions of 紫微 and 天府. */
  ziwei: number
  tianfu: number
}

/** Every star of the chart, palace by palace (indexed by branch), with brightness and birth-year 四化. */
export function placeStars(input: StarInput): StarPlacement[][] {
  const mi = input.month - 1
  const h = B(input.hourBranch)
  const d = input.lunarDay
  const Y = B(input.yearBranch)
  const ys = S(input.yearStem)
  const { ming, body, ziwei: zw, tianfu: tf } = input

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
  return stars
}
