// Nine Star Ki (九星氣学): the person's stars, the year, month and day boards read for them,
// lucky directions and the Japanese almanac day. The Lo Shu board itself (stars, squares,
// flight, year, month and day stars) is in core/luoshu, shared with Flying Stars; it is
// re-exported here so the art's own files keep one place to import from.
import { Solar } from 'lunar-typescript'
import { daysInMonth, type YMD } from '../../core/time/index.ts'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { FLIGHT, OPPOSITE, STARS, board, dayStar, monthStar, palaceOf, solarYearMonth, yearStar, type Board, type Element, type Palace, type Star } from '../../core/luoshu/index.ts'

export { FLIGHT, OPPOSITE, PALACE_EN, PALACE_JA, STARS, board, dayCycle, dayStar, monthStar, palaceOf, solarYearMonth, yearStar, type Board, type Element, type Palace, type Star } from '../../core/luoshu/index.ts'
export type { YMD } from '../../core/time/index.ts'

const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
const BRANCH_PALACE: Palace[] = ['N', 'NE', 'NE', 'E', 'SE', 'SE', 'S', 'SW', 'SW', 'W', 'NW', 'NW']

const GEN: Record<Element, Element> = { water: 'wood', wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water' }
const CTRL: Record<Element, Element> = { water: 'fire', fire: 'metal', metal: 'wood', wood: 'earth', earth: 'water' }
export type Relation = 'same' | 'supports-you' | 'you-support' | 'you-control' | 'controls-you'
export function relation(you: Star, other: Star): Relation {
  const a = STARS[you].element
  const b = STARS[other].element
  if (a === b) return 'same'
  if (GEN[b] === a) return 'supports-you'
  if (GEN[a] === b) return 'you-support'
  if (CTRL[a] === b) return 'you-control'
  return 'controls-you'
}
export const goodRelation = (r: Relation) => r === 'same' || r === 'supports-you' || r === 'you-support'

export interface DirectionInfo {
  palace: Palace
  star: Star
  status: 'best' | 'good' | 'neutral' | 'bad'
  reasons: string[]
}

/** Lucky and unlucky directions on a board for a person. */
export function directions(b: Board, honmei: Star, getsumei: Star | null, branch: string, breakLabel: string): DirectionInfo[] {
  const five = FLIGHT.find((p) => b[p] === 5)!
  const mine = FLIGHT.find((p) => b[p] === honmei)!
  const bi = BRANCHES.indexOf(branch)
  const broken = bi >= 0 ? BRANCH_PALACE[(bi + 6) % 12] : null
  return FLIGHT.filter((p) => p !== 'C').map((palace) => {
    const star = b[palace]
    const reasons: string[] = []
    if (palace === five) reasons.push('五黄殺 (Five Yellow: the heaviest bad direction)')
    if (five !== 'C' && palace === OPPOSITE[five]) reasons.push('暗剣殺 (Dark Sword: trouble from outside)')
    if (palace === mine) reasons.push('本命殺 (your own star: trouble through yourself)')
    if (mine !== 'C' && palace === OPPOSITE[mine]) reasons.push('本命的殺 (opposite your star: plans go off target)')
    if (palace === broken) reasons.push(`${breakLabel} (the direction broken by this period's animal)`)
    if (reasons.length) return { palace, star, status: 'bad', reasons }
    const g1 = goodRelation(relation(honmei, star)) && star !== 5
    const g2 = getsumei ? goodRelation(relation(getsumei, star)) : true
    return { palace, star, status: g1 && g2 ? 'best' : g1 ? 'good' : 'neutral', reasons }
  })
}

export const ROKUYO = ['大安', '赤口', '先勝', '友引', '先負', '仏滅'] as const
export type Rokuyo = (typeof ROKUYO)[number]

export interface DayInfo {
  date: YMD
  star: Star
  rokuyo: Rokuyo
  ganzhi: string
  monthBranch: string
  lunar: { month: number; day: number }
  marks: string[]
}

const ICHIRYU: Record<string, string> = { 寅: '丑午', 卯: '酉寅', 辰: '子卯', 巳: '卯辰', 午: '巳午', 未: '酉午', 申: '子未', 酉: '卯申', 戌: '午酉', 亥: '酉戌', 子: '亥子', 丑: '卯子' }
const FUJOJU: number[][] = [[3, 11, 19, 27], [2, 10, 18, 26], [1, 9, 17, 25], [4, 12, 20, 28], [5, 13, 21, 29], [6, 14, 22, 30]]
const TENSHA: Record<string, string> = { 寅: '戊寅', 卯: '戊寅', 辰: '戊寅', 巳: '甲午', 午: '甲午', 未: '甲午', 申: '戊申', 酉: '戊申', 戌: '戊申', 亥: '甲子', 子: '甲子', 丑: '甲子' }
const SANRINBO: Record<string, string> = { 寅: '亥', 巳: '亥', 申: '亥', 亥: '亥', 卯: '寅', 午: '寅', 酉: '寅', 子: '寅', 辰: '午', 未: '午', 戌: '午', 丑: '午' }

export function dayInfo(d: YMD): DayInfo {
  const l = Solar.fromYmdHms(d.year, d.month, d.day, 12, 0, 0).getLunar()
  const gz = l.getDayInGanZhi()
  const br = gz[1]
  const mb = l.getMonthZhiExact()
  const lm = Math.abs(l.getMonth())
  const ld = l.getDay()
  const marks: string[] = []
  if (TENSHA[mb] === gz) marks.push('天赦日')
  if (ICHIRYU[mb].includes(br)) marks.push('一粒万倍日')
  if (br === '寅') marks.push('寅の日')
  if (br === '巳') marks.push(gz === '己巳' ? '己巳の日' : '巳の日')
  if (FUJOJU[(lm - 1) % 6].includes(ld)) marks.push('不成就日')
  if (SANRINBO[mb] === br) marks.push('三隣亡')
  return { date: d, star: dayStar(d), rokuyo: ROKUYO[(lm + ld) % 6], ganzhi: gz, monthBranch: mb, lunar: { month: lm, day: ld }, marks }
}

export interface NineStarChart {
  honmei: Star
  getsumei: Star
  nichimei: Star
  keisha: Palace | null
  solarYear: number
  birthBoard: Board
  monthBoard: Board
  gender: string
}

export function nineStarChart(base: ChartResult): NineStarChart {
  const sy = solarYearMonth(base.utcMillis)
  const honmei = yearStar(sy.year)
  const getsumei = monthStar(honmei, sy.month)
  const mb = board(getsumei)
  let keisha: Palace | null = FLIGHT.find((p) => mb[p] === honmei)!
  if (keisha === 'C') keisha = honmei === 5 ? null : OPPOSITE[STARS[honmei].home]
  return {
    honmei,
    getsumei,
    nichimei: dayStar(base.input.date),
    keisha,
    solarYear: sy.year,
    birthBoard: board(honmei),
    monthBoard: mb,
    gender: base.input.gender,
  }
}

export const yearBranch = (solarYear: number) => BRANCHES[(((solarYear - 4) % 12) + 12) % 12]
export const monthBranchOf = (solarMonth: number) => BRANCHES[(solarMonth + 1) % 12]
/** Solar month 1 (寅) starts at 立春 in early February, so month m starts in Gregorian month m + 1. */
export const SOLAR_MONTH_START = ['4 Feb', '6 Mar', '5 Apr', '5 May', '6 Jun', '7 Jul', '7 Aug', '8 Sep', '8 Oct', '7 Nov', '7 Dec', '6 Jan']

export interface Period {
  solarYear: number
  solarMonth?: number
  center: Star
  board: Board
  branch: string
  mine: Palace
  dirs: DirectionInfo[]
}

export function yearPeriod(c: NineStarChart, solarYear: number): Period {
  const center = yearStar(solarYear)
  const b = board(center)
  const branch = yearBranch(solarYear)
  return { solarYear, center, board: b, branch, mine: palaceOf(b, c.honmei), dirs: directions(b, c.honmei, c.getsumei, branch, '歳破') }
}

export function monthPeriod(c: NineStarChart, solarYear: number, solarMonth: number): Period {
  const center = monthStar(yearStar(solarYear), solarMonth)
  const b = board(center)
  const branch = monthBranchOf(solarMonth)
  return { solarYear, solarMonth, center, board: b, branch, mine: palaceOf(b, c.honmei), dirs: directions(b, c.honmei, c.getsumei, branch, '月破') }
}

/** How a year feels by where your star sits: good for pushing ahead, a resting year, or a year of change to take carefully. */
export type CycleKind = 'good' | 'rest' | 'care'
export const CYCLE_KIND: Record<Palace, CycleKind> = { N: 'rest', SW: 'rest', E: 'good', SE: 'good', C: 'care', NW: 'good', W: 'good', NE: 'care', S: 'care' }
/** The usual Japanese name for the luck of a year in each square (運気). */
export const CYCLE_JA: Record<Palace, string> = { N: '停滞運', SW: '準備運', E: '発展運', SE: '成熟運', C: '八方塞がり', NW: '充実運', W: '収穫運', NE: '変化運', S: '頂上運' }

export interface CycleYear {
  solarYear: number
  palace: Palace
  kind: CycleKind
  now: boolean
}

/** Where your star sits in a solar year (from 立春). */
const yearPalace = (c: NineStarChart, solarYear: number): Palace => palaceOf(board(yearStar(solarYear)), c.honmei)

/**
 * The nine-year round that holds a solar year: it opens with the year your star sits in the north
 * (the resting year at the bottom of the round) and runs N, SW, E, SE, C, NW, W, NE, S.
 */
export function nineYearCycle(c: NineStarChart, solarYear: number): CycleYear[] {
  let start = solarYear
  while (yearPalace(c, start) !== 'N') start--
  return Array.from({ length: 9 }, (_, i) => {
    const y = start + i
    const palace = yearPalace(c, y)
    return { solarYear: y, palace, kind: CYCLE_KIND[palace], now: y === solarYear }
  })
}

/** The first year after `solarYear` of a kind. */
export function nextCycleYear(c: NineStarChart, solarYear: number, kind: CycleKind): number {
  for (let y = solarYear + 1; ; y++) if (CYCLE_KIND[yearPalace(c, y)] === kind) return y
}

export function dayDirections(c: NineStarChart, info: DayInfo): DirectionInfo[] {
  return directions(board(info.star), c.honmei, c.getsumei, info.ganzhi[1], '日破')
}

export function nineStarMonth(year: number, month: number): DayInfo[] {
  const n = daysInMonth(year, month)
  return Array.from({ length: n }, (_, i) => dayInfo({ year, month, day: i + 1 }))
}
