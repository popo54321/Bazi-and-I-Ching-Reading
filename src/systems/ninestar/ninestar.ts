import { Solar } from 'lunar-typescript'
import { A } from '../../astro/ephemeris'
import type { ChartResult } from '../../chart/engine/chart'
import { dateAtOffset, daysInMonth, type YMD } from '../../core/time'

export type Star = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type Palace = 'C' | 'NW' | 'W' | 'NE' | 'S' | 'N' | 'SW' | 'E' | 'SE'
export type Element = 'water' | 'earth' | 'wood' | 'metal' | 'fire'
export type { YMD } from '../../core/time'

export const STARS: Record<Star, { ja: string; kana: string; en: string; element: Element; colour: string; hex: string; home: Palace; trigram: string }> = {
  1: { ja: '一白水星', kana: 'いっぱくすいせい', en: 'One White Water', element: 'water', colour: 'white', hex: '#8a9bb0', home: 'N', trigram: '坎' },
  2: { ja: '二黒土星', kana: 'じこくどせい', en: 'Two Black Earth', element: 'earth', colour: 'black', hex: '#3a332c', home: 'SW', trigram: '坤' },
  3: { ja: '三碧木星', kana: 'さんぺきもくせい', en: 'Three Jade Wood', element: 'wood', colour: 'jade blue', hex: '#2c7a7b', home: 'E', trigram: '震' },
  4: { ja: '四緑木星', kana: 'しろくもくせい', en: 'Four Green Wood', element: 'wood', colour: 'green', hex: '#2f7a4f', home: 'SE', trigram: '巽' },
  5: { ja: '五黄土星', kana: 'ごおうどせい', en: 'Five Yellow Earth', element: 'earth', colour: 'yellow', hex: '#c49a1c', home: 'C', trigram: '中' },
  6: { ja: '六白金星', kana: 'ろっぱくきんせい', en: 'Six White Metal', element: 'metal', colour: 'white', hex: '#7d7f86', home: 'NW', trigram: '乾' },
  7: { ja: '七赤金星', kana: 'しちせききんせい', en: 'Seven Red Metal', element: 'metal', colour: 'red', hex: '#c0352b', home: 'W', trigram: '兌' },
  8: { ja: '八白土星', kana: 'はっぱくどせい', en: 'Eight White Earth', element: 'earth', colour: 'white', hex: '#a06a1c', home: 'NE', trigram: '艮' },
  9: { ja: '九紫火星', kana: 'きゅうしかせい', en: 'Nine Purple Fire', element: 'fire', colour: 'purple', hex: '#6b3fa0', home: 'S', trigram: '離' },
}

export const PALACE_EN: Record<Palace, string> = { C: 'centre', NW: 'north-west', W: 'west', NE: 'north-east', S: 'south', N: 'north', SW: 'south-west', E: 'east', SE: 'south-east' }
export const PALACE_JA: Record<Palace, string> = { C: '中宮', NW: '乾宮', W: '兌宮', NE: '艮宮', S: '離宮', N: '坎宮', SW: '坤宮', E: '震宮', SE: '巽宮' }
/** The order the stars fly through the Lo Shu square. */
export const FLIGHT: Palace[] = ['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE']
export const OPPOSITE: Record<Palace, Palace> = { C: 'C', NW: 'SE', SE: 'NW', W: 'E', E: 'W', NE: 'SW', SW: 'NE', S: 'N', N: 'S' }
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
const BRANCH_PALACE: Palace[] = ['N', 'NE', 'NE', 'E', 'SE', 'SE', 'S', 'SW', 'SW', 'W', 'NW', 'NW']

const wrap = (n: number): Star => ((((n - 1) % 9) + 9) % 9 + 1) as Star

/** Year star from the solar year (which begins at 立春, about 4 February). */
export function yearStar(solarYear: number): Star {
  let s = String(Math.abs(solarYear)).split('').reduce((a, c) => a + Number(c), 0)
  while (s > 9) s = String(s).split('').reduce((a, c) => a + Number(c), 0)
  return wrap(11 - s)
}

/** Month star: month 1 is the 寅 month starting at 立春, month 12 the 丑 month. */
export function monthStar(ys: Star, solarMonth: number): Star {
  const first = [1, 4, 7].includes(ys) ? 8 : [2, 5, 8].includes(ys) ? 2 : 5
  return wrap(first - (solarMonth - 1))
}

const jdn = (d: YMD) => Math.floor(Date.UTC(d.year, d.month - 1, d.day) / 86400000) + 2440588
/** 0 is 甲子. */
export const dayCycle = (d: YMD) => (((jdn(d) + 49) % 60) + 60) % 60

function jstJdn(date: Date) {
  const t = dateAtOffset(date.getTime(), 9)
  return jdn({ year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() })
}
function nearestJiazi(j: number) {
  const off = (((j + 49) % 60) + 60) % 60
  return off <= 30 ? j - off : j - off + 60
}
const switchCache = new Map<number, { jdn: number; yang: boolean }[]>()
function switches(year: number) {
  let s = switchCache.get(year)
  if (!s) {
    const seasons = A.Seasons(year)
    s = [
      { jdn: nearestJiazi(jstJdn(seasons.jun_solstice.date)), yang: false },
      { jdn: nearestJiazi(jstJdn(seasons.dec_solstice.date)), yang: true },
    ]
    switchCache.set(year, s)
  }
  return s
}

/** Day star (日家九星): rising from 1 after the 甲子 day nearest the winter solstice, falling from 9 after the one nearest the summer solstice. */
export function dayStar(d: YMD): Star {
  const j = jdn(d)
  const pts = [...switches(d.year - 1), ...switches(d.year), ...switches(d.year + 1)].filter((p) => p.jdn <= j)
  const p = pts.reduce((a, b) => (b.jdn > a.jdn ? b : a))
  const n = j - p.jdn
  return p.yang ? wrap(1 + n) : wrap(9 - n)
}

export type Board = Record<Palace, Star>
export function board(center: Star): Board {
  const b = {} as Board
  FLIGHT.forEach((p, i) => (b[p] = wrap(center + i)))
  return b
}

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

/** Solar year and month (1 = 寅 month) of a moment, by the exact solar terms. */
export function solarYearMonth(ms: number): { year: number; month: number; yearBranch: string; monthBranch: string } {
  const t = dateAtOffset(ms, 8)
  const l = Solar.fromYmdHms(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes(), 0).getLunar()
  const yg = l.getYearInGanZhiExact()
  const mid = Solar.fromYmd(t.getUTCFullYear(), 7, 1).getLunar().getYearInGanZhiExact()
  const year = yg === mid ? t.getUTCFullYear() : t.getUTCFullYear() - 1
  const mb = l.getMonthZhiExact()
  return { year, month: ((BRANCHES.indexOf(mb) - 2 + 12) % 12) + 1, yearBranch: yg[1], monthBranch: mb }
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

/** Where your star sits on a board, which sets the theme of that year or month. */
export const palaceOf = (b: Board, s: Star): Palace => FLIGHT.find((p) => b[p] === s)!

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
