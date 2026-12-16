// 大六壬 (Great Six Ren): the heaven plate is turned so the monthly general (月將) sits over the
// hour; four lessons (四課) are drawn from the day stem and branch; three transmissions (三傳)
// are chosen from them by the nine methods (九宗門); and the twelve heavenly generals (天將)
// are laid round the plate from the noble (貴人). Rules follow the common teaching of manuals
// such as 大六壬指南 and 六壬大全. One simplification: 涉害 is settled by the short rule
// (孟 before 仲 before 季; on a tie, a yang day takes the stem's lesson and a yin day the branch's)
// rather than by counting each step of harm.
import { Solar } from 'lunar-typescript'
import { BRANCHES, BRANCH_INFO, CONTROLS, GENERATES, STEMS, STEM_INFO, type Branch, type Element, type Stem } from '../../core/ganzhi'
import { pick, type Lang } from '../../i18n/lang'
import { LIUREN_WORDS, type LiurenWords } from './words'
import type { OracleTone } from '../../core/tone'

const bi = (b: Branch) => BRANCHES.indexOf(b)
const br = (n: number) => BRANCHES[((n % 12) + 12) % 12]
const elB = (b: Branch): Element => BRANCH_INFO[b].element
const yangB = (b: Branch) => bi(b) % 2 === 0
const yangS = (s: Stem) => STEMS.indexOf(s) % 2 === 0

/** Where each day stem lodges on the earth plate (寄宮). */
export const LODGE: Record<Stem, Branch> = { 甲: '寅', 乙: '辰', 丙: '巳', 丁: '未', 戊: '巳', 己: '未', 庚: '申', 辛: '戌', 壬: '亥', 癸: '丑' }

/** The monthly general (月將): set by the last 中氣 solar term. Names as lunar-typescript gives them. */
const GENERAL_BY_QI: Record<string, Branch> = { 雨水: '亥', 春分: '戌', 谷雨: '酉', 小满: '申', 夏至: '未', 大暑: '午', 处暑: '巳', 秋分: '辰', 霜降: '卯', 小雪: '寅', 冬至: '丑', 大寒: '子' }
export const GENERAL_NAME: Record<Branch, string> = { 亥: '登明', 戌: '河魁', 酉: '從魁', 申: '傳送', 未: '小吉', 午: '勝光', 巳: '太乙', 辰: '天罡', 卯: '太衝', 寅: '功曹', 丑: '大吉', 子: '神后' }

/** The heaven plate: which branch sits over each earth branch when the general is put on the hour. */
export function heavenPlate(general: Branch, hour: Branch): Record<Branch, Branch> {
  const shift = bi(general) - bi(hour)
  return Object.fromEntries(BRANCHES.map((b) => [b, br(bi(b) + shift)])) as Record<Branch, Branch>
}
/** The earth branch under a heaven branch. */
const under = (plate: Record<Branch, Branch>, h: Branch) => BRANCHES.find((e) => plate[e] === h)!

export type Rel = '下賊上' | '上剋下' | '比和' | '下生上' | '上生下'
function relOf(lower: Element, upper: Element): Rel {
  if (CONTROLS[lower] === upper) return '下賊上'
  if (CONTROLS[upper] === lower) return '上剋下'
  if (lower === upper) return '比和'
  return GENERATES[lower] === upper ? '下生上' : '上生下'
}

export interface Lesson {
  n: 1 | 2 | 3 | 4
  /** The lower character: the day stem for lesson 1, otherwise an earth branch. */
  lower: Stem | Branch
  /** Earth position the upper sits over. */
  seat: Branch
  upper: Branch
  rel: Rel
}

export type Method = '賊剋' | '比用' | '涉害' | '遙剋' | '昂星' | '別責' | '八專' | '伏吟' | '返吟'
export const METHOD_EN: Record<Method, string> = {
  賊剋: 'Harm (賊剋): one lesson’s lower harms its upper, or its upper controls its lower, and that upper starts the matter.',
  比用: 'Kinship (比用): several lessons have harm; the one that matches the day stem’s yin or yang is taken.',
  涉害: 'Wading through harm (涉害): several lessons have harm and kinship cannot choose; the one seated deepest in harm is taken.',
  遙剋: 'Harm at a distance (遙剋): no lesson has harm within it, so an upper that harms the day stem, or that the day stem harms, is taken.',
  昂星: 'Looking up and down (昂星): no harm near or far; the start is found from the branch 酉.',
  別責: 'Borrowed charge (別責): only three different lessons and no harm; the start is borrowed from the stem’s partner or the branch’s triad.',
  八專: 'Eight in one (八專): stem and branch share a seat and there is no harm; count three places from the lessons.',
  伏吟: 'Hidden groan (伏吟): the heaven plate lies exactly on the earth plate; things are stuck and quiet.',
  返吟: 'Returning groan (返吟): every heaven branch sits opposite its earth branch; things go back and forth.',
}

/** 刑 (punishment): 子卯, 寅巳申, 丑戌未; 辰午酉亥 punish themselves. */
const PUNISH: Record<Branch, Branch> = { 子: '卯', 卯: '子', 寅: '巳', 巳: '申', 申: '寅', 丑: '戌', 戌: '未', 未: '丑', 辰: '辰', 午: '午', 酉: '酉', 亥: '亥' }
const clash = (b: Branch) => br(bi(b) + 6)
/** 驛馬 (the travelling horse) of a branch: 申子辰 寅, 寅午戌 申, 巳酉丑 亥, 亥卯未 巳. */
const HORSE: Record<Branch, Branch> = { 申: '寅', 子: '寅', 辰: '寅', 寅: '申', 午: '申', 戌: '申', 巳: '亥', 酉: '亥', 丑: '亥', 亥: '巳', 卯: '巳', 未: '巳' }
/** 干合: the stem each stem pairs with. */
const STEM_PARTNER: Record<Stem, Stem> = { 甲: '己', 己: '甲', 乙: '庚', 庚: '乙', 丙: '辛', 辛: '丙', 丁: '壬', 壬: '丁', 戊: '癸', 癸: '戊' }
const MENG = new Set<Branch>(['寅', '申', '巳', '亥'])
const ZHONG = new Set<Branch>(['子', '午', '卯', '酉'])

export type GeneralName = '貴人' | '螣蛇' | '朱雀' | '六合' | '勾陳' | '青龍' | '天空' | '白虎' | '太常' | '玄武' | '太陰' | '天后'
const GENERALS: GeneralName[] = ['貴人', '螣蛇', '朱雀', '六合', '勾陳', '青龍', '天空', '白虎', '太常', '玄武', '太陰', '天后']
export const GENERAL_EN: Record<GeneralName, { en: string; good: boolean; means: string }> = {
  貴人: { en: 'Noble', good: true, means: 'help from people of rank, favour and protection' },
  螣蛇: { en: 'Flying Serpent', good: false, means: 'fright, worry and strange happenings' },
  朱雀: { en: 'Vermilion Bird', good: false, means: 'words, letters, news and quarrels' },
  六合: { en: 'Six Harmony', good: true, means: 'agreements, marriage, go-betweens and deals' },
  勾陳: { en: 'Hooked Array', good: false, means: 'delay, land, fights and lawsuits' },
  青龍: { en: 'Green Dragon', good: true, means: 'money, celebration and good fortune' },
  天空: { en: 'Heavenly Void', good: false, means: 'empty talk, deceit and plans with no substance' },
  白虎: { en: 'White Tiger', good: false, means: 'force, illness, injury and loss' },
  太常: { en: 'Grand Constant', good: true, means: 'food, clothing, feasts and steady gains' },
  玄武: { en: 'Black Warrior', good: false, means: 'theft, secrets and loss' },
  太陰: { en: 'Great Yin', good: true, means: 'quiet help, women and hidden plans' },
  天后: { en: 'Heavenly Empress', good: true, means: 'women, kindness and favour from above' },
}
/** The noble's branch by day stem, for daytime and night-time casts. */
const NOBLE: Record<Stem, [Branch, Branch]> = { 甲: ['丑', '未'], 戊: ['丑', '未'], 庚: ['丑', '未'], 乙: ['子', '申'], 己: ['子', '申'], 丙: ['亥', '酉'], 丁: ['亥', '酉'], 壬: ['巳', '卯'], 癸: ['巳', '卯'], 辛: ['午', '寅'] }

export type Kin = '兄弟' | '父母' | '子孫' | '妻財' | '官鬼'
export const KIN_EN: Record<Kin, string> = {
  兄弟: 'peers and rivals; money shared or spent',
  父母: 'elders, documents, a home and help that supports you',
  子孫: 'children, joy and rest; it removes trouble',
  妻財: 'money, a wife or girlfriend, and goods',
  官鬼: 'work, the law, a husband or boyfriend; also illness and pressure',
}
function kinOf(day: Element, e: Element): Kin {
  if (day === e) return '兄弟'
  if (GENERATES[e] === day) return '父母'
  if (GENERATES[day] === e) return '子孫'
  if (CONTROLS[day] === e) return '妻財'
  return '官鬼'
}

export interface Transmission {
  branch: Branch
  /** Hidden stem from the day's ten-day week (遁干); none when the branch is void. */
  stem?: Stem
  general: GeneralName
  kin: Kin
  void: boolean
}

export interface Moment {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export interface LiurenChart {
  day: { stem: Stem; branch: Branch }
  hour: Branch
  general: Branch
  daytime: boolean
  plate: Record<Branch, Branch>
  /** Heavenly general standing on each heaven branch. */
  generals: Record<Branch, GeneralName>
  lessons: Lesson[]
  method: Method
  /** Extra method names that also apply, such as 返吟 with 賊剋. */
  also: Method[]
  transmissions: [Transmission, Transmission, Transmission]
  voids: [Branch, Branch]
  label: string
  /** The 中氣 solar term that set the monthly general, for a board cast from a moment. */
  qi?: string
}

/** The three transmissions as branches and the method that chose them. */
export function chooseTransmissions(stem: Stem, dayBranch: Branch, plate: Record<Branch, Branch>, lessons: Lesson[]): { method: Method; also: Method[]; chain: [Branch, Branch, Branch] } {
  const dayEl = STEM_INFO[stem].element
  const yang = yangS(stem)
  const ganUp = lessons[0].upper
  const zhiUp = lessons[2].upper
  const next = (b: Branch) => plate[b]
  const normal = (first: Branch): [Branch, Branch, Branch] => [first, next(first), next(next(first))]
  const fuyin = BRANCHES.every((b) => plate[b] === b)
  const fanyin = BRANCHES.every((b) => plate[b] === clash(b))
  const also: Method[] = fanyin ? ['返吟'] : []

  if (fuyin) {
    const ke = lessons.find((l) => l.rel === '下賊上' || l.rel === '上剋下')
    const first = ke ? ke.upper : yang ? ganUp : zhiUp
    let mid = PUNISH[first]
    if (mid === first) mid = yang ? zhiUp : ganUp
    let last = PUNISH[mid]
    if (last === mid || last === first) last = clash(mid)
    return { method: '伏吟', also: [], chain: [first, mid, last] }
  }

  // 賊剋, 比用, 涉害: harm inside the lessons. Lower harming upper (賊) comes before upper controlling lower (剋).
  const zei = lessons.filter((l) => l.rel === '下賊上')
  const ke = lessons.filter((l) => l.rel === '上剋下')
  const pool = zei.length ? zei : ke
  if (pool.length) {
    const uniq = pool.filter((l, i) => pool.findIndex((x) => x.upper === l.upper) === i)
    if (uniq.length === 1) return { method: '賊剋', also, chain: normal(uniq[0].upper) }
    const kin = uniq.filter((l) => yangB(l.upper) === yang)
    if (kin.length === 1) return { method: '比用', also, chain: normal(kin[0].upper) }
    const cands = kin.length ? kin : uniq
    const rank = (l: Lesson) => (MENG.has(l.seat) ? 0 : ZHONG.has(l.seat) ? 1 : 2)
    const best = Math.min(...cands.map(rank))
    const top = cands.filter((l) => rank(l) === best)
    const pick = top.length === 1 ? top[0] : (top.find((l) => (yang ? l.n <= 2 : l.n >= 3)) ?? top[0])
    return { method: '涉害', also, chain: normal(pick.upper) }
  }

  if (fanyin) {
    // 返吟 with no harm (無依, also called 井欄射): the branch's travelling horse, then the branch's upper, then the stem's.
    return { method: '返吟', also: [], chain: [HORSE[dayBranch], zhiUp, ganUp] }
  }

  const bazhuan = LODGE[stem] === dayBranch
  const distinct = new Set(lessons.map((l) => `${l.seat}${l.upper}`)).size
  // 遙剋: an upper (lessons 2 to 4) that harms the day stem (蒿矢), or else one the day stem harms (彈射).
  if (!bazhuan) {
    const ups = lessons.slice(1).map((l) => l.upper).filter((b, i, a) => a.indexOf(b) === i)
    const hit = ups.filter((b) => CONTROLS[elB(b)] === dayEl)
    const shot = ups.filter((b) => CONTROLS[dayEl] === elB(b))
    const yao = hit.length ? hit : shot
    if (yao.length) {
      const kin = yao.filter((b) => yangB(b) === yang)
      return { method: '遙剋', also: [], chain: normal(kin.length === 1 ? kin[0] : (kin[0] ?? yao[0])) }
    }
  }
  if (bazhuan) {
    const first = yang ? br(bi(ganUp) + 2) : br(bi(lessons[3].upper) - 2)
    return { method: '八專', also: [], chain: [first, ganUp, ganUp] }
  }
  if (distinct < 4) {
    const first = yang ? plate[LODGE[STEM_PARTNER[stem]]] : br(bi(dayBranch) + 4)
    return { method: '別責', also: [], chain: [first, ganUp, ganUp] }
  }
  // 昂星: a yang day looks up (the heaven branch over earth 酉), a yin day looks down (the earth branch under heaven 酉).
  if (yang) return { method: '昂星', also: [], chain: [plate['酉'], zhiUp, ganUp] }
  return { method: '昂星', also: [], chain: [under(plate, '酉'), ganUp, zhiUp] }
}

/** The two void branches of the day's ten-day week. */
export function voidOf(stem: Stem, branch: Branch): [Branch, Branch] {
  const start = bi(branch) - STEMS.indexOf(stem)
  return [br(start + 10), br(start + 11)]
}
/** The hidden stem a branch carries in the day's ten-day week (遁干), if any. */
function hiddenStem(stem: Stem, branch: Branch, b: Branch): Stem | undefined {
  const k = (((bi(b) - (bi(branch) - STEMS.indexOf(stem))) % 12) + 12) % 12
  return k < 10 ? STEMS[k] : undefined
}

/** Builds the full board from a day pillar, the hour branch and the monthly general. */
export function buildChart(stem: Stem, dayBranch: Branch, hour: Branch, general: Branch, label = ''): LiurenChart {
  const plate = heavenPlate(general, hour)
  const l1u = plate[LODGE[stem]]
  const l2u = plate[l1u]
  const l3u = plate[dayBranch]
  const l4u = plate[l3u]
  const stemEl = STEM_INFO[stem].element
  const lessons: Lesson[] = [
    { n: 1, lower: stem, seat: LODGE[stem], upper: l1u, rel: relOf(stemEl, elB(l1u)) },
    { n: 2, lower: l1u, seat: l1u, upper: l2u, rel: relOf(elB(l1u), elB(l2u)) },
    { n: 3, lower: dayBranch, seat: dayBranch, upper: l3u, rel: relOf(elB(dayBranch), elB(l3u)) },
    { n: 4, lower: l3u, seat: l3u, upper: l4u, rel: relOf(elB(l3u), elB(l4u)) },
  ]
  const { method, also, chain } = chooseTransmissions(stem, dayBranch, plate, lessons)
  const daytime = bi(hour) >= bi('卯') && bi(hour) <= bi('申')
  const noble = NOBLE[stem][daytime ? 0 : 1]
  const seat = under(plate, noble)
  const forward = ['亥', '子', '丑', '寅', '卯', '辰'].includes(seat)
  const generals = Object.fromEntries(GENERALS.map((g, i) => [br(bi(noble) + (forward ? i : -i)), g])) as Record<Branch, GeneralName>
  const voids = voidOf(stem, dayBranch)
  const transmissions = chain.map((b) => ({ branch: b, stem: hiddenStem(stem, dayBranch, b), general: generals[b], kin: kinOf(stemEl, elB(b)), void: voids.includes(b) })) as [Transmission, Transmission, Transmission]
  return { day: { stem, branch: dayBranch }, hour, general, daytime, plate, generals, lessons, method, also, transmissions, voids, label }
}

/** The board for a moment: the day pillar, the hour and the general of the month by solar term. */
export function castLiuren(t: Moment): LiurenChart {
  const lunar = Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, 0).getLunar()
  const gz = lunar.getDayInGanZhi()
  const hour = lunar.getTimeZhi() as Branch
  const qi = lunar.getPrevQi()
  const general = GENERAL_BY_QI[qi.getName()]
  return { ...buildChart(gz[0] as Stem, gz[1] as Branch, hour, general, `${gz}日 ${hour}時, ${GENERAL_NAME[general]} ${general} general (after ${qi.getName()})`), qi: qi.getName() }
}

export type LrTone = OracleTone

export interface LrPoint {
  text: string
  weight: number
  /** Set on the point that describes a transmission: 0 start, 1 middle, 2 end. */
  stage?: 0 | 1 | 2
}

/** A rough leaning from the three transmissions: their generals, the void, and how the last one meets the day stem. */
export function leaning(c: LiurenChart, lang: Lang = 'en', words?: LiurenWords): { tone: LrTone; points: LrPoint[] } {
  const p = (words ?? pick(LIUREN_WORDS, lang)).point
  const points: LrPoint[] = []
  c.transmissions.forEach((t, i) => {
    const stage = i as 0 | 1 | 2
    points.push({ text: p.transmission({ stage, branch: t.branch, general: t.general, kin: t.kin }), weight: GENERAL_EN[t.general].good ? 0.5 : -0.5, stage })
    if (t.void) points.push({ text: p.void(t.branch, stage), weight: -0.5 })
  })
  const end = c.transmissions[2]
  const dayEl = STEM_INFO[c.day.stem].element
  if (GENERATES[elB(end.branch)] === dayEl) points.push({ text: p.endFeeds, weight: 1.5 })
  else if (CONTROLS[elB(end.branch)] === dayEl) points.push({ text: p.endControls, weight: -1.5 })
  else if (CONTROLS[dayEl] === elB(end.branch)) points.push({ text: p.youControl, weight: 0.5 })
  if (c.method === '伏吟') points.push({ text: p.fuyin, weight: -0.5 })
  if (c.method === '返吟' || c.also.includes('返吟')) points.push({ text: p.fanyin, weight: -0.5 })
  const score = points.reduce((s, p) => s + p.weight, 0)
  return { tone: score >= 1.5 ? 'good' : score <= -1.5 ? 'poor' : 'mixed', points }
}
