// The working of the Lucky names and numbers page (ROADMAP J6), without React. Pages may not
// reach inside an art's folder, so the page gets the numerology art's Thai tables from here.
// A name: each letter's ทักษา group, and the place that group holds for the birth day.
// A phone number or a car plate: the digit sum, the digit pairs, and the birth day's
// bad-luck digit (เลขกาลกิณี). The letter table, the sums and the pairs are the
// numerology art's own (src/arts/numerology/thaiNumbers.ts).
import * as S from 'suriyayatra'
import { letterGroup, norm, pairKey, phoneCheck, plateCheck, PLANET_LETTERS, thaiName, type ThaiName } from '../../arts/numerology/thaiNumbers.ts'
import { THAI_PAIR, THAI_TOTAL, VERDICT_EN, type ThaiMeaning, type Verdict } from '../../arts/numerology/thaiTexts.ts'
import { THAI_PAIR_TH, THAI_TOTAL_TH, VERDICT_TH } from '../../arts/numerology/thaiTexts.th.ts'

export type { ThaiMeaning, Verdict }
export { pairKey }

/** The 1–100 meanings, the pair meanings and the grade words of Thai เลขศาสตร์, in each language. */
export const MEANINGS = {
  en: { total: THAI_TOTAL, pair: THAI_PAIR, verdict: VERDICT_EN },
  th: { total: THAI_TOTAL_TH, pair: THAI_PAIR_TH, verdict: VERDICT_TH },
}

export type Place = S.TaksaPlace
export type DayPlanet = S.DayPlanet

/** The birth days in the order of the week: Wednesday night (ราหู, 8) after Wednesday. */
export const BIRTH_DAYS: readonly DayPlanet[] = [1, 2, 3, 4, 8, 5, 6, 7]

/** The eight places, in ทักษา order. */
export const PLACES: readonly Place[] = S.TAKSA_PLACES

/** The places naming guides want the first letter of a name to come from. */
export const BEST_PLACES: readonly Place[] = ['เดช', 'ศรี', 'มนตรี']

/** How a place reads for a name or a number: one of the best three, the bad-luck place, or fine. */
export type Feel = 'best' | 'fine' | 'bad'
export const placeFeel = (p: Place): Feel => (p === 'กาลกิณี' ? 'bad' : BEST_PLACES.includes(p) ? 'best' : 'fine')

/** The planet in each place for a birth day. */
export const placesFor = (birth: DayPlanet): Record<Place, DayPlanet> => S.taksa(birth)

/** The letters of each place for a birth day, in ทักษา order. */
export function lettersByPlace(birth: DayPlanet): { place: Place; planet: DayPlanet; letters: string[] }[] {
  const t = placesFor(birth)
  return PLACES.map((place) => ({ place, planet: t[place], letters: [...PLANET_LETTERS[t[place]]] }))
}

/** The digit of a place for a birth day: the Thai planet numbers are the digits 1 to 8. */
export const digitOf = (birth: DayPlanet, place: Place): number => placesFor(birth)[place]

/** The bad-luck digit (เลขกาลกิณี) for a birth day: Sunday 6, Monday 1, Tuesday 2 and so on. */
export const kalakiniDigit = (birth: DayPlanet): number => digitOf(birth, 'กาลกิณี')

/** The digits of the best three places for a birth day, smallest first. */
export const goodDigits = (birth: DayPlanet): number[] => BEST_PLACES.map((p) => digitOf(birth, p)).sort((a, b) => a - b)

/** Adds the digits again and again until one is left: 46 → 10 → 1. */
export function digitRoot(n: number): number {
  let x = Math.abs(n)
  while (x > 9) x = [...String(x)].reduce((a, c) => a + Number(c), 0)
  return x
}

const isConsonant = (c: string) => /[ก-ฮ]/.test(c)

export interface LetterRead {
  ch: string
  planet: DayPlanet
  place: Place
}

export interface NameRead {
  /** Every letter and vowel that a ทักษา group holds, in the order typed (tone marks left out). */
  letters: LetterRead[]
  /** The bad-luck letters found, each once. */
  bad: string[]
  /** The first consonant of the name (leading vowels such as เ are skipped), if any. */
  first: LetterRead | null
  /** The name's number by the เลขศาสตร์ letter table. */
  number: ThaiName | null
}

/** Reads a Thai name for a birth day. Null when it holds no Thai letter. */
export function readName(name: string, birth: DayPlanet): NameRead | null {
  const letters: LetterRead[] = []
  for (const ch of norm(name)) {
    const planet = letterGroup(ch)
    if (planet) letters.push({ ch, planet, place: S.taksaPlace(birth, planet) })
  }
  if (!letters.length) return null
  const bad = [...new Set(letters.filter((l) => l.place === 'กาลกิณี').map((l) => l.ch))]
  const first = letters.find((l) => isConsonant(l.ch)) ?? null
  return { letters, bad, first, number: thaiName(name) }
}

/** The grade of a total in the 1–100 list; undefined beyond it. */
export const totalVerdict = (n: number): Verdict | undefined => THAI_TOTAL[n]?.v

export interface DigitCheck {
  digit: number
  /** Where the bad-luck digit shows in the number, if it does. */
  found: boolean
  /** True when the total, added down to one digit, is the bad-luck digit. */
  root: boolean
}

function digitCheck(digits: string, total: number, birth: DayPlanet | null): DigitCheck | null {
  if (!birth) return null
  const digit = kalakiniDigit(birth)
  return { digit, found: digits.includes(String(digit)), root: digitRoot(total) === digit }
}

/** A grade from several checks: good when all are good, weak when at least half are weak, else mixed. */
export function overall(vs: readonly Verdict[]): Verdict {
  const bad = vs.filter((v) => v === 'bad').length
  if (vs.length && vs.every((v) => v === 'good')) return 'good'
  return bad * 2 >= vs.length ? 'bad' : 'mixed'
}

export interface PhoneRead {
  digits: string
  total: number
  pairs: { pair: string; v: Verdict }[]
  counts: Record<Verdict, number>
  kalakini: DigitCheck | null
  /** The three checks together. */
  grade: Verdict
}

/** A phone number: the sum of every digit, the six pairs of the last seven digits and, with a birth day, the bad-luck digit. */
export function readPhone(input: string, birth: DayPlanet | null): PhoneRead | null {
  const c = phoneCheck(input)
  if (!c) return null
  const pairs = c.pairs.map((pair) => ({ pair, v: THAI_PAIR[pairKey(pair)].v }))
  const counts: Record<Verdict, number> = { good: 0, mixed: 0, bad: 0 }
  for (const p of pairs) counts[p.v]++
  const kalakini = digitCheck(c.digits, c.total, birth)
  const checks: Verdict[] = [totalVerdict(c.total) ?? 'mixed', counts.good >= 4 ? 'good' : counts.bad >= 3 ? 'bad' : 'mixed']
  if (kalakini) checks.push(kalakini.found || kalakini.root ? 'bad' : 'good')
  return { digits: c.digits, total: c.total, pairs, counts, kalakini, grade: overall(checks) }
}

export interface PlateRead {
  letters: { ch: string; value: number }[]
  digits: string
  /** Only the digits added up: the way most people count. */
  digitTotal: number
  /** The letters by the letter table and the digits together. */
  total: number
  kalakini: DigitCheck | null
  /** The owner's bad-luck letters in the plate, each once. */
  badLetters: string[]
  grade: Verdict
}

/** A car plate: both totals and, with the owner's birth day, the bad-luck digit and letters. The province is not counted. */
export function readPlate(input: string, birth: DayPlanet | null): PlateRead | null {
  const c = plateCheck(input)
  if (!c) return null
  const digitTotal = [...c.digits].reduce((a, d) => a + Number(d), 0)
  const kalakini = digitCheck(c.digits, c.total, birth)
  const badLetters = birth ? [...new Set(c.letters.map((l) => l.ch).filter((ch) => PLANET_LETTERS[placesFor(birth)['กาลกิณี']].includes(ch)))] : []
  const checks: Verdict[] = [totalVerdict(c.total) ?? 'mixed']
  if (c.digits && c.letters.length) checks.push(totalVerdict(digitTotal) ?? 'mixed')
  if (kalakini) checks.push(kalakini.found || kalakini.root || badLetters.length ? 'bad' : 'good')
  return { letters: c.letters, digits: c.digits, digitTotal, total: c.total, kalakini, badLetters, grade: overall(checks) }
}
