// Plum Blossom I Ching (梅花易數) casting and analysis.
// Casting follows Shao Yong's rules: Early Heaven trigram numbers
// (乾1 兌2 離3 震4 巽5 坎6 艮7 坤8), remainders by 8 for trigrams
// (0 counts as 8) and by 6 for the moving line (0 counts as 6).
import { Solar } from 'lunar-typescript'
import { BRANCHES, BRANCH_INFO, ELEMENT_CN, type Branch, type Element } from '../../core/ganzhi/index.ts'
import { hexagramByLines, hexagramOf, trigramByLines, trigramByNum, type Hexagram, type Line, type Trigram } from './data.ts'
import { DIRECTIONS, SIGN_GROUPS, splitWords } from './signs.ts'
import type { OracleTone } from '../../core/tone/index.ts'

export type CastMethod = CastInput['method']

export interface TimeCastInput {
  method: 'time'
  /** Local clock time where the question is asked. */
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export interface NumbersCastInput {
  method: 'numbers'
  /** First number gives the upper trigram, second the lower. */
  a: number
  b: number
  /** Optional hour branch added to the moving-line sum (traditional for sounds and objects). */
  addHour?: { year: number; month: number; day: number; hour: number; minute: number }
}

export interface ThreeNumbersCastInput {
  method: 'three-numbers'
  /** Upper trigram, lower trigram, moving line. */
  a: number
  b: number
  c: number
}

export interface CountCastInput {
  method: 'count'
  /** How many things were seen, or sounds heard (物數占, 聲音占). */
  n: number
  /** The time it was noticed: its hour gives the lower trigram and joins the moving-line sum. */
  addHour: Moment
}

export interface SignCastInput {
  method: 'sign'
  /** A sign from SIGN_GROUPS, as "group:index". */
  sign: string
  /** A direction id from DIRECTIONS: where the sign was, or where it came from. */
  direction: string
  addHour: Moment
}

export interface WordCastInput {
  method: 'word'
  /** A word, name or phrase (字占). */
  text: string
}

export type CastInput = TimeCastInput | NumbersCastInput | ThreeNumbersCastInput | CountCastInput | SignCastInput | WordCastInput

/** The sign a "group:index" key names. */
export function signOf(key: string) {
  const [g, i] = key.split(':')
  return SIGN_GROUPS.find((x) => x.id === g)?.signs[Number(i)]
}

export const mod = (n: number, m: number): number => {
  const r = ((n % m) + m) % m
  return r === 0 ? m : r
}

/** Branch number 子=1 … 亥=12. */
export const branchNumber = (b: Branch): number => BRANCHES.indexOf(b) + 1

export interface LunarTime {
  yearBranch: Branch
  /** Lunar month 1–12 (a leap month counts as its ordinary month). */
  lunarMonth: number
  lunarDay: number
  hourBranch: Branch
  label: string
}

export function lunarTime(t: { year: number; month: number; day: number; hour: number; minute: number }): LunarTime {
  const lunar = Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, 0).getLunar()
  const yearBranch = lunar.getYearZhi() as Branch
  const hourBranch = lunar.getTimeZhi() as Branch
  const lunarMonth = Math.abs(lunar.getMonth())
  const lunarDay = lunar.getDay()
  return {
    yearBranch,
    lunarMonth,
    lunarDay,
    hourBranch,
    label: `${lunar.getYearInGanZhi()}年 ${lunar.getMonthInChinese()}月 ${lunar.getDayInChinese()} ${hourBranch}時`,
  }
}

export interface CastSteps {
  upperNum: number
  lowerNum: number
  movingNum: number
  /** Plain-English working, for the reader and the Claude export. */
  working: string[]
  lunar?: LunarTime
}

export function castNumbers(input: CastInput): CastSteps {
  if (input.method === 'time') {
    const lt = lunarTime(input)
    const y = branchNumber(lt.yearBranch)
    const h = branchNumber(lt.hourBranch)
    const upperSum = y + lt.lunarMonth + lt.lunarDay
    const lowerSum = upperSum + h
    return {
      upperNum: mod(upperSum, 8),
      lowerNum: mod(lowerSum, 8),
      movingNum: mod(lowerSum, 6),
      lunar: lt,
      working: [
        `Lunar time: ${lt.label}`,
        `Year branch ${lt.yearBranch} = ${y}, lunar month = ${lt.lunarMonth}, lunar day = ${lt.lunarDay}, hour branch ${lt.hourBranch} = ${h}`,
        `Upper trigram: ${y} + ${lt.lunarMonth} + ${lt.lunarDay} = ${upperSum}, remainder by 8 = ${mod(upperSum, 8)}`,
        `Lower trigram: ${upperSum} + ${h} = ${lowerSum}, remainder by 8 = ${mod(lowerSum, 8)}`,
        `Moving line: ${lowerSum}, remainder by 6 = ${mod(lowerSum, 6)}`,
      ],
    }
  }
  if (input.method === 'numbers') {
    const a = Math.trunc(input.a)
    const b = Math.trunc(input.b)
    let movingSum = a + b
    const working = [
      `Upper trigram: ${a}, remainder by 8 = ${mod(a, 8)}`,
      `Lower trigram: ${b}, remainder by 8 = ${mod(b, 8)}`,
    ]
    let lunar: LunarTime | undefined
    if (input.addHour) {
      lunar = lunarTime(input.addHour)
      const h = branchNumber(lunar.hourBranch)
      movingSum += h
      working.push(`Moving line: ${a} + ${b} + hour ${lunar.hourBranch} (${h}) = ${movingSum}, remainder by 6 = ${mod(movingSum, 6)}`)
    } else {
      working.push(`Moving line: ${a} + ${b} = ${movingSum}, remainder by 6 = ${mod(movingSum, 6)}`)
    }
    return { upperNum: mod(a, 8), lowerNum: mod(b, 8), movingNum: mod(movingSum, 6), working, lunar }
  }
  if (input.method === 'count') {
    const n = Math.trunc(input.n)
    const lunar = lunarTime(input.addHour)
    const h = branchNumber(lunar.hourBranch)
    return {
      upperNum: mod(n, 8),
      lowerNum: mod(n + h, 8),
      movingNum: mod(n + h, 6),
      lunar,
      working: [
        `Upper trigram: the count ${n}, remainder by 8 = ${mod(n, 8)}`,
        `Lower trigram: ${n} + hour ${lunar.hourBranch} (${h}) = ${n + h}, remainder by 8 = ${mod(n + h, 8)}`,
        `Moving line: ${n + h}, remainder by 6 = ${mod(n + h, 6)}`,
      ],
    }
  }
  if (input.method === 'sign') {
    const sign = signOf(input.sign)
    const dir = DIRECTIONS.find((d) => d.id === input.direction)
    if (!sign || !dir) throw new Error('Unknown sign or direction')
    const lunar = lunarTime(input.addHour)
    const h = branchNumber(lunar.hourBranch)
    const up = trigramByNum(sign.trigram)
    const low = trigramByNum(dir.trigram)
    const sum = sign.trigram + dir.trigram + h
    return {
      upperNum: sign.trigram,
      lowerNum: dir.trigram,
      movingNum: mod(sum, 6),
      lunar,
      working: [
        `Upper trigram: the sign, ${sign.en.toLowerCase()} (${sign.zh}), belongs to ${up.zh} ${up.en} = ${sign.trigram}`,
        `Lower trigram: the direction, ${dir.en.toLowerCase()}, belongs to ${low.zh} ${low.en} in the Later Heaven (後天) arrangement = ${dir.trigram}`,
        `Moving line: ${sign.trigram} + ${dir.trigram} + hour ${lunar.hourBranch} (${h}) = ${sum}, remainder by 6 = ${mod(sum, 6)}`,
      ],
    }
  }
  if (input.method === 'word') {
    const parts = splitWords(input.text)
    if (!parts) throw new Error('Too few letters')
    const { upper, lower, upperCount: u, lowerCount: l } = parts
    return {
      upperNum: mod(u, 8),
      lowerNum: mod(l, 8),
      movingNum: mod(u + l, 6),
      working: [
        `Upper part: “${upper}”, ${u} letters, remainder by 8 = ${mod(u, 8)}`,
        `Lower part: “${lower}”, ${l} letters, remainder by 8 = ${mod(l, 8)}`,
        `Moving line: ${u} + ${l} = ${u + l}, remainder by 6 = ${mod(u + l, 6)}`,
      ],
    }
  }
  const a = Math.trunc(input.a)
  const b = Math.trunc(input.b)
  const c = Math.trunc(input.c)
  return {
    upperNum: mod(a, 8),
    lowerNum: mod(b, 8),
    movingNum: mod(c, 6),
    working: [
      `Upper trigram: ${a}, remainder by 8 = ${mod(a, 8)}`,
      `Lower trigram: ${b}, remainder by 8 = ${mod(b, 8)}`,
      `Moving line: ${c}, remainder by 6 = ${mod(c, 6)}`,
    ],
  }
}

// ---- Five-element relations ----

const GENERATES: Record<Element, Element> = { Wood: 'Fire', Fire: 'Earth', Earth: 'Metal', Metal: 'Water', Water: 'Wood' }
const CONTROLS: Record<Element, Element> = { Wood: 'Earth', Earth: 'Water', Water: 'Fire', Fire: 'Metal', Metal: 'Wood' }

export type Relation = 'same' | 'other-generates-body' | 'body-generates-other' | 'body-controls-other' | 'other-controls-body'

export function relationToBody(body: Element, other: Element): Relation {
  if (body === other) return 'same'
  if (GENERATES[other] === body) return 'other-generates-body'
  if (GENERATES[body] === other) return 'body-generates-other'
  if (CONTROLS[body] === other) return 'body-controls-other'
  return 'other-controls-body'
}

export type Tone = OracleTone

export const RELATION_INFO: Record<Relation, { zh: string; en: string; th: string; tone: Tone; meaning: string }> = {
  same: { zh: '比和', en: 'Same element', th: 'ธาตุเดียวกัน', tone: 'good', meaning: 'Support and agreement; things go smoothly with help from peers.' },
  'other-generates-body': { zh: '生體', en: 'Feeds the body', th: 'ให้กำเนิดตัวเรา', tone: 'good', meaning: 'Help arrives from outside; the most favourable relation.' },
  'body-controls-other': { zh: '體克', en: 'Body controls it', th: 'ตัวเราข่ม', tone: 'mixed', meaning: 'You can get the result, but it takes effort and drive.' },
  'body-generates-other': { zh: '洩體', en: 'Drains the body', th: 'ดึงพลังตัวเรา', tone: 'mixed', meaning: 'You give out energy, money or time; some loss or tiredness.' },
  'other-controls-body': { zh: '克體', en: 'Controls the body', th: 'ข่มตัวเรา', tone: 'poor', meaning: 'Pressure or obstacles against you; the least favourable relation.' },
}

// ---- Seasonal strength (旺相休囚死) ----

export type Strength = '旺' | '相' | '休' | '囚' | '死'
export const STRENGTH_EN: Record<Strength, string> = {
  旺: 'Prosperous (in season)',
  相: 'Strong (fed by the season)',
  休: 'Resting (feeds the season)',
  囚: 'Trapped (fights the season)',
  死: 'Weak (controlled by the season)',
}

export function seasonalStrength(element: Element, seasonElement: Element): Strength {
  if (element === seasonElement) return '旺'
  if (GENERATES[seasonElement] === element) return '相'
  if (GENERATES[element] === seasonElement) return '休'
  if (CONTROLS[element] === seasonElement) return '囚'
  return '死'
}

/** Lunar month 1 = 寅 month. */
export const monthBranch = (lunarMonth: number): Branch => BRANCHES[(lunarMonth + 1) % 12]

// ---- Full reading ----

export interface TrigramRole {
  trigram: Trigram
  role: 'body' | 'use' | 'mutual-lower' | 'mutual-upper' | 'changed'
  relation?: Relation
}

export interface PlumReading {
  input: CastInput
  steps: CastSteps
  main: Hexagram
  mutual: Hexagram
  changed: Hexagram
  movingLine: number
  /** Which half of the main hexagram is the body (the unmoving trigram). */
  bodyPosition: 'upper' | 'lower'
  body: Trigram
  use: Trigram
  useRelation: Relation
  mutualRelations: { lower: Relation; upper: Relation }
  changedTrigram: Trigram
  changedRelation: Relation
  season?: { monthBranch: Branch; element: Element; bodyStrength: Strength }
  /** Overall leaning from body and use, adjusted by the changed trigram. */
  outlook: Tone
  summary: string[]
}

export type Moment = { year: number; month: number; day: number; hour: number; minute: number }

/** Month branch by the solar terms, which sets each element's seasonal strength. */
export function seasonBranch(t: Moment): Branch {
  return Solar.fromYmdHms(t.year, t.month, t.day, t.hour, t.minute, 0).getLunar().getMonthZhiExact() as Branch
}

export function readPlumBlossom(input: CastInput, when?: Moment): PlumReading {
  const steps = castNumbers(input)
  const upper = trigramByNum(steps.upperNum)
  const lower = trigramByNum(steps.lowerNum)
  const main = hexagramOf(upper, lower)
  const moving = steps.movingNum
  const lines = [...main.lines] as Line[]

  const mutual = hexagramOf(trigramByLines(lines.slice(2, 5)), trigramByLines(lines.slice(1, 4)))
  const changedLines = [...lines]
  changedLines[moving - 1] = (1 - changedLines[moving - 1]) as Line
  const changed = hexagramByLines(changedLines)

  const bodyPosition = moving <= 3 ? 'upper' : 'lower'
  const body = bodyPosition === 'upper' ? upper : lower
  const use = bodyPosition === 'upper' ? lower : upper
  const changedTrigram = bodyPosition === 'upper' ? changed.lower : changed.upper

  const useRelation = relationToBody(body.element, use.element)
  const mutualRelations = {
    lower: relationToBody(body.element, mutual.lower.element),
    upper: relationToBody(body.element, mutual.upper.element),
  }
  const changedRelation = relationToBody(body.element, changedTrigram.element)

  let season: PlumReading['season']
  const moment = when ?? (input.method === 'time' ? input : 'addHour' in input ? input.addHour : undefined)
  if (moment) {
    const mb = seasonBranch(moment)
    const el = BRANCH_INFO[mb].element
    season = { monthBranch: mb, element: el, bodyStrength: seasonalStrength(body.element, el) }
  }

  const score = (r: Relation) => ({ good: 1, mixed: 0, poor: -1 })[RELATION_INFO[r].tone]
  let total = score(useRelation) * 2 + score(changedRelation) * 2 + score(mutualRelations.lower) * 0.5 + score(mutualRelations.upper) * 0.5
  if (season) total += season.bodyStrength === '旺' || season.bodyStrength === '相' ? 1 : season.bodyStrength === '死' || season.bodyStrength === '囚' ? -1 : 0
  const outlook: Tone = total >= 1.5 ? 'good' : total <= -1.5 ? 'poor' : 'mixed'

  const el = (t: Trigram) => `${t.zh} ${t.en} (${t.element} ${ELEMENT_CN[t.element]})`
  const summary = [
    `Body 體: ${el(body)}, the ${bodyPosition} trigram. This stands for you, the one asking.`,
    `Use 用: ${el(use)}. This stands for the matter or the other side. ${RELATION_INFO[useRelation].en} (${RELATION_INFO[useRelation].zh}): ${RELATION_INFO[useRelation].meaning}`,
    `Mutual 互 ${mutual.zh} shows how things develop: lower ${el(mutual.lower)} ${RELATION_INFO[mutualRelations.lower].en.toLowerCase()}, upper ${el(mutual.upper)} ${RELATION_INFO[mutualRelations.upper].en.toLowerCase()}.`,
    `Changed 變 ${changed.zh} shows the outcome: ${el(changedTrigram)} ${RELATION_INFO[changedRelation].en.toLowerCase()}. ${RELATION_INFO[changedRelation].meaning}`,
  ]
  if (season) summary.push(`Season: ${season.monthBranch} month is ${season.element}, so the body is ${season.bodyStrength} ${STRENGTH_EN[season.bodyStrength].toLowerCase()}.`)

  return { input, steps, main, mutual, changed, movingLine: moving, bodyPosition, body, use, useRelation, mutualRelations, changedTrigram, changedRelation, season, outlook, summary }
}
