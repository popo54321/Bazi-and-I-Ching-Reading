// Xuan Kong Flying Stars (玄空飛星) and Eight Mansions (八宅).
// Pure functions: the 24 mountains, the natal chart of a home (下卦 and 替卦),
// its formations, the annual and monthly overlay, the yearly afflictions, and
// the personal Ming Gua (命卦).
import { FLIGHT, OPPOSITE, STARS, board, monthStar, yearStar, type Board, type Element, type Palace, type Star } from '../../core/luoshu/index.ts'

export { FLIGHT, OPPOSITE, STARS, board, type Board, type Palace, type Star }

export type Yuan = 'earth' | 'heaven' | 'man'

export interface Mountain {
  /** 0 to 23, clockwise from 壬. */
  index: number
  zh: string
  pinyin: string
  palace: Palace
  yuan: Yuan
  yang: boolean
  /** Compass degree at the middle of the mountain. */
  centre: number
  /** Star given by the replacement verse (替卦 / 起星). */
  replacement: Star
}

const ZH = '壬子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥'
const PINYIN = ['Ren', 'Zi', 'Gui', 'Chou', 'Gen', 'Yin', 'Jia', 'Mao', 'Yi', 'Chen', 'Xun', 'Si', 'Bing', 'Wu', 'Ding', 'Wei', 'Kun', 'Shen', 'Geng', 'You', 'Xin', 'Xu', 'Qian', 'Hai']
const PALACES: Palace[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const YUANS: Yuan[] = ['earth', 'heaven', 'man']
/**
 * Yin and yang of the mountains in Xuan Kong: 甲庚壬丙, 乾坤艮巽 and 寅申巳亥 are yang;
 * 子午卯酉, 辰戌丑未 and 乙辛丁癸 are yin.
 */
const YANG = new Set('甲庚壬丙乾坤艮巽寅申巳亥')
/**
 * The replacement verse (楊公挨星訣, as taught in the Shen school):
 * 子癸並甲申，貪狼一路行；壬卯乙未坤，五位為巨門；乾亥辰巽巳，連戌武曲名；
 * 酉辛丑艮丙，星星是破軍；寅午庚丁上，右弼四星臨。
 */
const REPLACE: Record<string, Star> = {}
for (const [chars, star] of [['子癸甲申', 1], ['壬卯乙未坤', 2], ['乾亥辰巽巳戌', 6], ['酉辛丑艮丙', 7], ['寅午庚丁', 9]] as [string, Star][]) {
  for (const c of chars) REPLACE[c] = star
}

export const MOUNTAINS: Mountain[] = Array.from({ length: 24 }, (_, i) => ({
  index: i,
  zh: ZH[i],
  pinyin: PINYIN[i],
  palace: PALACES[Math.floor(i / 3)],
  yuan: YUANS[i % 3],
  yang: YANG.has(ZH[i]),
  centre: (345 + i * 15) % 360,
  replacement: REPLACE[ZH[i]],
}))

export const mountainByZh = (zh: string) => MOUNTAINS.find((m) => m.zh === zh)!

/** Normalise any angle to 0 ≤ a < 360. */
export const norm = (a: number) => ((a % 360) + 360) % 360

/** The mountain a compass bearing falls in. Each mountain spans 15°, 子 is 352.5° to 7.5°. */
export function mountainAt(deg: number): Mountain {
  return MOUNTAINS[Math.floor(norm(deg - 337.5) / 15)]
}

/** Short label such as S2 for 午: the palace and the mountain's place (1 to 3, clockwise). */
export const mountainLabel = (m: Mountain) => `${m.palace}${(m.index % 3) + 1}`

/** Chinese layout of the nine palaces: south at the top, east on the left. */
export const ROWS: Palace[][] = [
  ['SE', 'S', 'SW'],
  ['E', 'C', 'W'],
  ['NE', 'N', 'NW'],
]

/** Home palace (Lo Shu number) of each palace. */
export const PALACE_NUM: Record<Palace, Star> = { C: 5, NW: 6, W: 7, NE: 8, S: 9, N: 1, SW: 2, E: 3, SE: 4 }
const NUM_PALACE = Object.fromEntries(Object.entries(PALACE_NUM).map(([p, n]) => [n, p])) as Record<Star, Palace>

const wrap = (n: number): Star => ((((n - 1) % 9) + 9) % 9 + 1) as Star

/** Fly a star through the nine palaces from the centre, forwards (順飛) or backwards (逆飛). */
export function fly(center: Star, forward: boolean): Board {
  const b = {} as Board
  FLIGHT.forEach((p, i) => (b[p] = wrap(forward ? center + i : center - i)))
  return b
}

/** Period (元運) of a solar year. Period 1 began in 1864; each lasts 20 years. */
export function periodOfYear(solarYear: number): Star {
  return wrap(Math.floor((solarYear - 1864) / 20) + 1)
}

/** First solar year of a period, the one at or before `nearYear`. */
export function periodStart(period: Star, nearYear: number): number {
  let y = 1864 + (period - 1) * 20
  while (y + 180 <= nearYear) y += 180
  while (y > nearYear) y -= 180
  return y
}

export type ChartMethod = 'normal' | 'replacement'

export interface StarFlight {
  /** The base star found in the sitting or facing palace. */
  original: Star
  /** The star that goes into the centre (the replacement star in 替卦). */
  center: Star
  forward: boolean
  /** The mountain whose yin or yang decided the flight. */
  ruler: Mountain | null
}

export type FormationId =
  | 'wangShanWangXiang'
  | 'shangShanXiaShui'
  | 'shuangXingDaoXiang'
  | 'shuangXingDaoZuo'
  | 'fuYinMountain'
  | 'fuYinFacing'
  | 'fanYinMountain'
  | 'fanYinFacing'
  | 'parentString'
  | 'pearlString'
  | 'heShiMountain'
  | 'heShiFacing'
  | 'heShiCouple'

export interface NatalChart {
  period: Star
  facingDeg: number
  facing: Mountain
  sitting: Mountain
  /** Degrees from the middle of the facing mountain, from −7.5 to 7.5; positive is clockwise. */
  offset: number
  /** The neighbouring mountain the facing leans towards (兼). */
  leansTo: Mountain
  method: ChartMethod
  /** True when the replacement chart came out the same as the normal one. */
  replacementSame: boolean
  /** On the line between two mountains: 'major' between palaces (大空亡), 'minor' inside one (小空亡). */
  voidLine: 'major' | 'minor' | null
  base: Board
  mountainStars: Board
  facingStars: Board
  mountainFlight: StarFlight
  facingFlight: StarFlight
  formations: FormationId[]
}

/** Degrees from the middle of the mountain beyond which the replacement chart is used (only the middle 9° use the normal chart). */
export const REPLACEMENT_FROM = 4.5
/** Degrees from the middle beyond which the facing sits on the void line between mountains. */
export const VOID_FROM = 6

/**
 * How one star flies. The base star `n` found at the sitting (or facing) goes back to its
 * own palace; the mountain there of the same 元龍 (earth, heaven or man) as the sitting (or
 * facing) mountain sets the direction: yang forwards, yin backwards. Five has no palace, so
 * it borrows the period's palace. In a replacement chart the star is swapped for the
 * replacement star of that same mountain, but the direction still follows the original
 * mountain (替星入中，陰陽仍依原山). Five is never replaced (五黃無替).
 */
export function starFlight(n: Star, yuan: Yuan, period: Star, method: ChartMethod): StarFlight {
  const home = n === 5 ? NUM_PALACE[period] : NUM_PALACE[n]
  if (home === 'C') return { original: n, center: n, forward: true, ruler: null } // only in period 5, where 5 never reaches a side palace
  const ruler = MOUNTAINS.find((m) => m.palace === home && m.yuan === yuan)!
  const center = method === 'replacement' && n !== 5 ? ruler.replacement : n
  return { original: n, center, forward: ruler.yang, ruler }
}

export function natalChart(period: Star, facingDeg: number, force?: ChartMethod): NatalChart {
  const deg = norm(facingDeg)
  const facing = mountainAt(deg)
  const sitting = MOUNTAINS[(facing.index + 12) % 24]
  let offset = deg - facing.centre
  if (offset > 180) offset -= 360
  if (offset < -180) offset += 360
  const leansTo = MOUNTAINS[(facing.index + (offset >= 0 ? 1 : 23)) % 24]
  const method: ChartMethod = force ?? (Math.abs(offset) > REPLACEMENT_FROM ? 'replacement' : 'normal')
  const voidLine = Math.abs(offset) >= VOID_FROM ? (leansTo.palace === facing.palace ? 'minor' : 'major') : null
  const base = board(period)
  const mf = starFlight(base[sitting.palace], sitting.yuan, period, method)
  const ff = starFlight(base[facing.palace], facing.yuan, period, method)
  const mountainStars = fly(mf.center, mf.forward)
  const facingStars = fly(ff.center, ff.forward)
  const chart: NatalChart = {
    period,
    facingDeg: deg,
    facing,
    sitting,
    offset,
    leansTo,
    method,
    replacementSame: method === 'replacement' && mf.center === mf.original && ff.center === ff.original,
    voidLine,
    base,
    mountainStars,
    facingStars,
    mountainFlight: mf,
    facingFlight: ff,
    formations: [],
  }
  chart.formations = formations(chart)
  return chart
}

const SETS = [[1, 4, 7], [2, 5, 8], [3, 6, 9]]
const setOf = (s: Star) => SETS.findIndex((x) => x.includes(s))
function consecutive(a: Star, b: Star, c: Star) {
  const xs = [a, b, c]
  return xs.some((x) => xs.includes(wrap(x + 1)) && xs.includes(wrap(x + 2)))
}

/** The named patterns (格局) of a natal chart. */
export function formations(c: Pick<NatalChart, 'period' | 'sitting' | 'facing' | 'base' | 'mountainStars' | 'facingStars'>): FormationId[] {
  const out: FormationId[] = []
  const p = c.period
  const S = c.sitting.palace
  const F = c.facing.palace
  const m = c.mountainStars
  const f = c.facingStars
  if (m[S] === p && f[F] === p) out.push('wangShanWangXiang')
  else if (m[F] === p && f[S] === p) out.push('shangShanXiaShui')
  else if (m[F] === p && f[F] === p) out.push('shuangXingDaoXiang')
  else if (m[S] === p && f[S] === p) out.push('shuangXingDaoZuo')
  const loShu = board(5)
  const sameAs = (b: Board, ref: (p: Palace) => Star) => FLIGHT.every((x) => b[x] === ref(x))
  const inverse = (x: Palace) => wrap(10 - loShu[x])
  if (sameAs(m, (x) => loShu[x])) out.push('fuYinMountain')
  if (sameAs(f, (x) => loShu[x])) out.push('fuYinFacing')
  if (sameAs(m, inverse)) out.push('fanYinMountain')
  if (sameAs(f, inverse)) out.push('fanYinFacing')
  if (FLIGHT.every((x) => setOf(c.base[x]) === setOf(m[x]) && setOf(m[x]) === setOf(f[x]))) out.push('parentString')
  if (FLIGHT.every((x) => consecutive(c.base[x], m[x], f[x]))) out.push('pearlString')
  if (FLIGHT.every((x) => c.base[x] + m[x] === 10)) out.push('heShiMountain')
  if (FLIGHT.every((x) => c.base[x] + f[x] === 10)) out.push('heShiFacing')
  if (FLIGHT.every((x) => m[x] + f[x] === 10)) out.push('heShiCouple')
  return out
}

// ---------- Timeliness of a star in a period ----------

export type Timeliness = 'prosperous' | 'growing' | 'retreating' | 'dead' | 'killing'

/** 當旺 is the period star; the next two are 生氣; the one before is 退氣; 5 is always 煞; the rest are 死氣. */
export function timeliness(star: Star, period: Star): Timeliness {
  if (star === period) return 'prosperous'
  if (star === 5) return 'killing'
  const d = (((star - period) % 9) + 9) % 9
  if (d === 1 || d === 2) return 'growing'
  if (d === 8) return 'retreating'
  return 'dead'
}
export const timely = (t: Timeliness) => t === 'prosperous' || t === 'growing'

// ---------- Elements ----------

export const GEN: Record<Element, Element> = { water: 'wood', wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water' }
export const CTRL: Record<Element, Element> = { water: 'fire', fire: 'metal', metal: 'wood', wood: 'earth', earth: 'water' }
export const elementOf = (s: Star): Element => STARS[s].element

/** How star `a` (mountain) and star `b` (facing) meet. */
export type Meeting = 'same' | 'a-feeds-b' | 'b-feeds-a' | 'a-controls-b' | 'b-controls-a'
export function meeting(a: Star, b: Star): Meeting {
  const x = elementOf(a)
  const y = elementOf(b)
  if (x === y) return 'same'
  if (GEN[x] === y) return 'a-feeds-b'
  if (GEN[y] === x) return 'b-feeds-a'
  if (CTRL[x] === y) return 'a-controls-b'
  return 'b-controls-a'
}

// ---------- Annual and monthly overlay, afflictions ----------

export const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
export const BRANCH_ANIMAL = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
export const yearBranchOf = (solarYear: number) => BRANCHES[(((solarYear - 4) % 12) + 12) % 12]
/** Solar month 1 is the 寅 month from 立春. */
export const monthBranchOfSolar = (solarMonth: number) => BRANCHES[(solarMonth + 1) % 12]

/** Three Killings (三煞): the side of the compass opposite the branch's frame. */
export function sanSha(branch: string): { palace: Palace; mountains: string } {
  const i = BRANCHES.indexOf(branch)
  if ([8, 0, 4].includes(i)) return { palace: 'S', mountains: '巳午未' } // 申子辰 water frame
  if ([2, 6, 10].includes(i)) return { palace: 'N', mountains: '亥子丑' } // 寅午戌 fire frame
  if ([5, 9, 1].includes(i)) return { palace: 'E', mountains: '寅卯辰' } // 巳酉丑 metal frame
  return { palace: 'W', mountains: '申酉戌' } // 亥卯未 wood frame
}

export interface Afflictions {
  branch: string
  /** 太歲 Grand Duke: the mountain of the year's (or month's) branch. */
  taiSui: Mountain
  /** 歲破 (or 月破) Year Breaker: the opposite mountain. */
  breaker: Mountain
  sanSha: { palace: Palace; mountains: string }
  /** Where 五黃 and 二黑 sit on the board. */
  five: Palace
  two: Palace
}

export function afflictions(center: Star, branch: string): Afflictions {
  const b = board(center)
  const i = BRANCHES.indexOf(branch)
  return {
    branch,
    taiSui: mountainByZh(branch),
    breaker: mountainByZh(BRANCHES[(i + 6) % 12]),
    sanSha: sanSha(branch),
    five: FLIGHT.find((p) => b[p] === 5)!,
    two: FLIGHT.find((p) => b[p] === 2)!,
  }
}

export interface Overlay {
  solarYear: number
  solarMonth?: number
  center: Star
  board: Board
  afflictions: Afflictions
}

export function yearOverlay(solarYear: number): Overlay {
  const center = yearStar(solarYear)
  return { solarYear, center, board: board(center), afflictions: afflictions(center, yearBranchOf(solarYear)) }
}

export function monthOverlay(solarYear: number, solarMonth: number): Overlay {
  const center = monthStar(yearStar(solarYear), solarMonth)
  return { solarYear, solarMonth, center, board: board(center), afflictions: afflictions(center, monthBranchOfSolar(solarMonth)) }
}

// ---------- Ming Gua (命卦) and the Eight Mansions (八宅) ----------

export type MansionStar = 'shengQi' | 'tianYi' | 'yanNian' | 'fuWei' | 'huoHai' | 'liuSha' | 'wuGui' | 'jueMing'
export const GOOD_MANSIONS: MansionStar[] = ['shengQi', 'tianYi', 'yanNian', 'fuWei']
export const BAD_MANSIONS: MansionStar[] = ['huoHai', 'liuSha', 'wuGui', 'jueMing']

const TRIGRAM_ORDER: Palace[] = ['NW', 'N', 'NE', 'E', 'SE', 'S', 'SW', 'W'] // 乾 坎 艮 震 巽 離 坤 兌
const ABBR: Record<string, MansionStar> = { 生: 'shengQi', 天: 'tianYi', 延: 'yanNian', 禍: 'huoHai', 六: 'liuSha', 五: 'wuGui', 絕: 'jueMing' }
/**
 * 大遊年歌: for each house trigram, the stars of the next seven trigrams in the order
 * 乾 坎 艮 震 巽 離 坤 兌.
 */
const YOU_NIAN: Record<Palace, string> = {
  NW: '六天五禍絕延生',
  N: '五天生延絕禍六',
  NE: '六絕禍生延天五',
  E: '延生禍絕五天六',
  SE: '天五六禍生絕延',
  S: '六五絕延禍生天',
  SW: '天延絕生禍五六',
  W: '生禍延絕六五天',
  C: '',
}

/** The eight directions for a Gua (or a house sitting in that trigram). */
export function mansions(gua: Star): Record<MansionStar, Palace> {
  const home = NUM_PALACE[gua]
  const out = { fuWei: home } as Record<MansionStar, Palace>
  const start = TRIGRAM_ORDER.indexOf(home)
  ;[...YOU_NIAN[home]].forEach((ch, k) => (out[ABBR[ch]] = TRIGRAM_ORDER[(start + 1 + k) % 8]))
  return out
}

export const EAST_GROUP: Star[] = [1, 3, 4, 9]
export const groupOf = (gua: Star): 'East' | 'West' => (EAST_GROUP.includes(gua) ? 'East' : 'West')

/**
 * Ming Gua from the solar year (which starts at 立春, about 4 February).
 * Men: 11 minus the year's digit sum (mod 9); women: 4 plus it. A 5 becomes 2 for men and 8 for women.
 */
export function kuaNumber(solarYear: number, gender: 'male' | 'female'): { kua: Star; raw: Star } {
  const r = ((solarYear % 9) + 9) % 9
  const raw = wrap(gender === 'male' ? 11 - r : r + 4)
  const kua: Star = raw === 5 ? (gender === 'male' ? 2 : 8) : raw
  return { kua, raw }
}

export interface KuaProfile {
  solarYear: number
  gender: 'male' | 'female'
  kua: Star
  raw: Star
  group: 'East' | 'West'
  dirs: Record<MansionStar, Palace>
}

export function kuaProfile(solarYear: number, gender: 'male' | 'female'): KuaProfile {
  const { kua, raw } = kuaNumber(solarYear, gender)
  return { solarYear, gender, kua, raw, group: groupOf(kua), dirs: mansions(kua) }
}

/** The house's own trigram in Eight Mansions comes from its sitting palace. */
export const houseGua = (c: NatalChart): Star => PALACE_NUM[c.sitting.palace]
