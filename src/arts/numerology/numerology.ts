// Numerology calculations: Pythagorean (main method, after Hans Decoz's procedures),
// Chaldean (after Cheiro) and the shared date cycles. Pure functions, no state.
import type { YMD } from '../../core/time/index.ts'

export const MASTERS = [11, 22, 33] as const
export const KARMIC_DEBTS = [13, 14, 16, 19] as const
export type KarmicDebt = (typeof KARMIC_DEBTS)[number]

/** A number and the way it reduced. */
export interface Reduced {
  /** The number before the last reduction (the "compound"), or the value itself. */
  compound: number
  /** The final value: 1–9, or 11 / 22 / 33 when masters are kept. */
  value: number
  /** Every number met on the way down, starting with the compound. */
  chain: number[]
  master: boolean
  /** A karmic debt number met on the way down. */
  karmic?: KarmicDebt
}

export const digitSum = (n: number): number => {
  let s = 0
  for (const c of String(Math.abs(Math.trunc(n)))) s += Number(c)
  return s
}

/** Adds digits until one digit is left, stopping at 11, 22 or 33 when `keepMasters`. */
export function reduce(n: number, keepMasters = true): Reduced {
  const chain = [n]
  let x = n
  while (x > 9 && !(keepMasters && (MASTERS as readonly number[]).includes(x))) {
    x = digitSum(x)
    chain.push(x)
  }
  const karmic = chain.find((v) => (KARMIC_DEBTS as readonly number[]).includes(v)) as KarmicDebt | undefined
  return { compound: n, value: x, chain, master: x > 9, ...(karmic ? { karmic } : {}) }
}

/** One digit 1–9 (0 stays 0). */
export const single = (n: number): number => (n <= 0 ? 0 : ((n - 1) % 9) + 1)

/** "31/4", "11/2", "19/1" or "7". */
export function label(r: Reduced): string {
  if (r.master) return `${r.value}/${single(r.value)}`
  return r.compound > 9 ? `${r.compound}/${r.value}` : `${r.value}`
}

// ---------- Letters ----------

/** Pythagorean value: A=1 … I=9, J=1 … R=9, S=1 … Z=8. */
export const pythValue = (ch: string): number => {
  const c = ch.charCodeAt(0) - 65
  return c >= 0 && c < 26 ? (c % 9) + 1 : 0
}

/** Chaldean values as Cheiro gives them. There is no 9. */
const CHALDEAN: Record<string, number> = {}
;(
  [
    [1, 'AIJQY'],
    [2, 'BKR'],
    [3, 'CGLS'],
    [4, 'DMT'],
    [5, 'EHNX'],
    [6, 'UVW'],
    [7, 'OZ'],
    [8, 'FP'],
  ] as const
).forEach(([v, ls]) => [...ls].forEach((l) => (CHALDEAN[l] = v)))
export const chaldeanValue = (ch: string): number => CHALDEAN[ch] ?? 0

const SUFFIX = /^(JR|SR|II|III|IV)$/

/** Upper-case Latin letters of each name, accents removed, suffixes such as Jr or III dropped. */
export function nameParts(name: string): string[] {
  const parts = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[æÆ]/g, 'AE')
    .replace(/[øØ]/g, 'O')
    .toUpperCase()
    .split(/\s+/)
    .map((p) => p.replace(/[^A-Z]/g, ''))
    .filter(Boolean)
  return parts.filter((p, i) => i === 0 || !SUFFIX.test(p))
}

export const hasLatin = (s: string) => nameParts(s).length > 0
export const hasThai = (s: string) => /[฀-๿]/.test(s)

export type YRule = 'auto' | 'vowel' | 'consonant'
const isAEIOU = (c: string | undefined) => !!c && 'AEIOU'.includes(c)

/**
 * Is the letter at `i` a vowel? A, E, I, O and U always are. Y follows the common rule taught by
 * Hans Decoz: it is a vowel when it carries the vowel sound of its syllable (Lynn, Mary, Bryan,
 * Wyatt), and a consonant when a vowel comes just before it (Murray, Maloney) or when it opens the
 * name before a vowel (Yolanda). W is treated as a consonant.
 */
export function isVowelAt(word: string, i: number, y: YRule = 'auto'): boolean {
  const c = word[i]
  if (isAEIOU(c)) return true
  if (c !== 'Y') return false
  if (y !== 'auto') return y === 'vowel'
  if (isAEIOU(word[i - 1])) return false
  if (i === 0 && isAEIOU(word[i + 1])) return false
  return true
}

export interface PartNumbers {
  part: string
  all: number
  vowels: number
  consonants: number
  allR: Reduced
  vowelsR: Reduced
  consonantsR: Reduced
  /** Indexes of letters counted as vowels. */
  vowelIdx: number[]
}

export interface Letter {
  letter: string
  value: number
}

export interface NameNumbers {
  parts: PartNumbers[]
  /** Expression (Destiny): every letter. */
  expression: Reduced
  /** Soul Urge (Heart's Desire): vowels. */
  soul: Reduced
  /** Personality: consonants. */
  personality: Reduced
  /** How many letters have each value; index 1–9 (index 0 unused). */
  counts: number[]
  karmicLessons: number[]
  hiddenPassion: number[]
  subconscious: number
  balance: Reduced
  cornerstone: Letter
  capstone: Letter
  firstVowel: Letter | null
  /** Every Y in the name and how it was counted. */
  ys: { part: string; index: number; vowel: boolean }[]
}

const sumParts = (xs: number[]) => reduce(xs.reduce((a, b) => a + b, 0))

/**
 * The Pythagorean name numbers. Each name is added up and reduced on its own (keeping 11, 22 and
 * 33), then the results are added and reduced again: the method Hans Decoz teaches, which shows
 * master numbers and karmic debts hidden inside single names. Null when the name has no Latin
 * letters, or no vowels or no consonants.
 */
export function nameNumbers(name: string, y: YRule = 'auto'): NameNumbers | null {
  const words = nameParts(name)
  if (!words.length) return null
  const counts = Array(10).fill(0) as number[]
  const ys: NameNumbers['ys'] = []
  const parts = words.map((part): PartNumbers => {
    let all = 0
    let vowels = 0
    let consonants = 0
    const vowelIdx: number[] = []
    ;[...part].forEach((c, i) => {
      const v = pythValue(c)
      counts[v]++
      all += v
      const vowel = isVowelAt(part, i, y)
      if (c === 'Y') ys.push({ part, index: i, vowel })
      if (vowel) {
        vowels += v
        vowelIdx.push(i)
      } else consonants += v
    })
    return { part, all, vowels, consonants, allR: reduce(all), vowelsR: reduce(vowels), consonantsR: reduce(consonants), vowelIdx }
  })
  // A name of only vowels or only consonants (often a name still being typed) has no Soul or no
  // Personality number, so it gives no name numbers at all.
  if (!parts.some((p) => p.vowels) || !parts.some((p) => p.consonants)) return null
  const karmicLessons = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] === 0)
  const max = Math.max(...counts.slice(1))
  const first = parts[0]
  const fv = first.vowelIdx[0]
  return {
    parts,
    expression: sumParts(parts.map((p) => p.allR.value)),
    soul: sumParts(parts.map((p) => p.vowelsR.value)),
    personality: sumParts(parts.map((p) => p.consonantsR.value)),
    counts,
    karmicLessons,
    hiddenPassion: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] === max),
    subconscious: 9 - karmicLessons.length,
    balance: reduce(words.reduce((a, w) => a + pythValue(w[0]), 0)),
    cornerstone: { letter: first.part[0], value: pythValue(first.part[0]) },
    capstone: { letter: first.part[first.part.length - 1], value: pythValue(first.part[first.part.length - 1]) },
    firstVowel: fv === undefined ? null : { letter: first.part[fv], value: pythValue(first.part[fv]) },
    ys,
  }
}

// ---------- Birth date ----------

export type { YMD } from '../../core/time/index.ts'

export interface Cycle {
  number: Reduced
  /** Age the cycle starts (completed years). */
  from: number
  /** Age it ends; null for the last one. */
  to: number | null
}

export interface DateNumbers {
  birth: YMD
  /** Month, day and year each reduced on their own (masters kept). */
  month: Reduced
  day: Reduced
  year: Reduced
  lifePath: Reduced
  birthday: Reduced
  attitude: Reduced
  pinnacles: Cycle[]
  challenges: Cycle[]
}

const yearDigits = (y: number) => reduce(digitSum(y))

/**
 * Life Path: month, day and year are each reduced first (keeping 11 and 22), then added. This is
 * the method Decoz insists on, because adding every digit at once can hide a karmic debt.
 */
export function dateNumbers(birth: YMD): DateNumbers {
  const month = reduce(birth.month)
  const day = reduce(birth.day)
  const year = yearDigits(birth.year)
  const lifePath = reduce(month.value + day.value + year.value)
  // Pinnacles and challenges work from single digits.
  const m = single(birth.month)
  const d = single(birth.day)
  const yy = single(digitSum(birth.year))
  const p1 = reduce(m + d)
  const p2 = reduce(d + yy)
  const p3 = reduce(p1.value + p2.value)
  const p4 = reduce(m + yy)
  const c1 = Math.abs(m - d)
  const c2 = Math.abs(d - yy)
  const c3 = Math.abs(c1 - c2)
  const c4 = Math.abs(m - yy)
  const end1 = 36 - single(lifePath.value)
  const spans: [number, number | null][] = [
    [0, end1],
    [end1, end1 + 9],
    [end1 + 9, end1 + 18],
    [end1 + 18, null],
  ]
  const asCycle = (n: Reduced, i: number): Cycle => ({ number: n, from: spans[i][0], to: spans[i][1] })
  const plain = (n: number): Reduced => ({ compound: n, value: n, chain: [n], master: false })
  return {
    birth,
    month,
    day,
    year,
    lifePath,
    birthday: reduce(birth.day),
    attitude: reduce(birth.month + birth.day),
    pinnacles: [p1, p2, p3, p4].map(asCycle),
    challenges: [c1, c2, c3, c4].map((c, i) => asCycle(plain(c), i)),
  }
}

/** Completed years on a date. */
export function ageOn(birth: YMD, on: YMD): number {
  let a = on.year - birth.year
  if (on.month < birth.month || (on.month === birth.month && on.day < birth.day)) a--
  return a
}

export const cycleAt = (cs: Cycle[], age: number): number => {
  const i = cs.findIndex((c) => age >= c.from && (c.to === null || age < c.to))
  return i < 0 ? 0 : i
}

// ---------- Personal and universal cycles ----------

/** A yearly, monthly or daily number: one digit, with the master number it passed through. */
export interface CycleNumber {
  value: number
  master?: 11 | 22 | 33
  compound: number
}
const cyc = (n: number): CycleNumber => {
  const r = reduce(n)
  return r.master ? { value: single(r.value), master: r.value as 11 | 22 | 33, compound: n } : { value: r.value, compound: n }
}
export const cycleLabel = (c: CycleNumber) => (c.master ? `${c.master}/${c.value}` : `${c.value}`)

export const universalYear = (y: number) => cyc(digitSum(y))
export const universalMonth = (y: number, m: number) => cyc(single(digitSum(y)) + single(m))
export const universalDay = (y: number, m: number, d: number) => cyc(universalMonth(y, m).value + single(d))

/** Personal Year: birth month + birth day + the Universal Year, each reduced. It runs 1 January to 31 December. */
export const personalYear = (birth: YMD, y: number) => cyc(single(birth.month) + single(birth.day) + single(digitSum(y)))
export const personalMonth = (birth: YMD, y: number, m: number) => cyc(personalYear(birth, y).value + single(m))
export const personalDay = (birth: YMD, y: number, m: number, d: number) => cyc(personalMonth(birth, y, m).value + single(d))

// ---------- Transits and Essence ----------

export interface Transit {
  letter: string
  value: number
  from: number
  to: number
}

/** The letter of one name in force at an age: each letter lasts as many years as its value, then the name repeats. */
export function transitAt(part: string, age: number): Transit {
  const vals = [...part].map(pythValue)
  const total = vals.reduce((a, b) => a + b, 0)
  const start = age - (age % total)
  let t = age % total
  let acc = 0
  for (let i = 0; i < vals.length; i++) {
    if (t < vals[i]) return { letter: part[i], value: vals[i], from: start + acc, to: start + acc + vals[i] }
    t -= vals[i]
    acc += vals[i]
  }
  return { letter: part[0], value: vals[0], from: age, to: age + 1 }
}

export interface Essence {
  age: number
  physical: Transit
  mental: Transit
  spiritual: Transit
  essence: Reduced
}

/**
 * Transits after Decoz: the first name gives the Physical transit, the middle names strung
 * together the Mental, and the last name the Spiritual. With no middle name the last name gives
 * both the Mental and the Spiritual. Ages are completed years, changing on the birthday.
 */
export function essenceAt(parts: string[], age: number): Essence | null {
  if (!parts.length || age < 0) return null
  const first = parts[0]
  const last = parts[parts.length - 1]
  const middle = parts.length > 2 ? parts.slice(1, -1).join('') : last
  const physical = transitAt(first, age)
  const mental = transitAt(middle, age)
  const spiritual = transitAt(last, age)
  return { age, physical, mental, spiritual, essence: reduce(physical.value + mental.value + spiritual.value) }
}

// ---------- Chaldean ----------

export interface ChaldeanName {
  name: string
  total: number
  /** The compound read in Cheiro's table: the total, or reduced by adding digits until 52 or under. */
  compound: number
  single: number
}

export function chaldeanName(name: string): ChaldeanName | null {
  const parts = nameParts(name)
  if (!parts.length) return null
  const total = parts.join('').split('').reduce((a, c) => a + chaldeanValue(c), 0)
  let compound = total
  while (compound > 52) compound = digitSum(compound)
  return { name: parts.join(' '), total, compound, single: single(total) }
}

/** Cheiro's birth number (the day of birth) and the number of the whole birth date. */
export const chaldeanBirth = (b: YMD) => ({
  birthNumber: single(b.day),
  destiny: single(digitSum(b.day) + digitSum(b.month) + digitSum(b.year)),
  destinyCompound: digitSum(b.day) + digitSum(b.month) + digitSum(b.year),
})

// ---------- Harmony ----------

/** The three number families most numerologists use for harmony: 1-5-7, 2-4-8, 3-6-9. */
export const FAMILY: Record<number, number[]> = { 1: [1, 5, 7], 5: [1, 5, 7], 7: [1, 5, 7], 2: [2, 4, 8], 4: [2, 4, 8], 8: [2, 4, 8], 3: [3, 6, 9], 6: [3, 6, 9], 9: [3, 6, 9] }
export const inFamily = (a: number, b: number) => FAMILY[single(a)]?.includes(single(b)) ?? false
