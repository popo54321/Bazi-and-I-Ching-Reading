// Thai เลขศาสตร์ (Thai popular number lore): the value of every Thai letter, vowel and tone mark,
// name sums, the กาลกิณี letter check, and the phone-number and car-plate method.
import * as S from 'suriyayatra'

/**
 * The letter table of เลขศาสตร์. Checked against sinsae.com, s-momclub.com and
 * programcalculator.com, which agree on every sign they list. ไม้ตรี (๊) is missing from those
 * three; 7 is the value common tables give it.
 */
const ROWS: [number, string][] = [
  [1, 'กดถทภฤ' + 'าำุ' + '่'],
  [2, 'ขงชบป' + 'เแู' + '้'],
  [3, 'ฆตฑฒฃ' + '๋'],
  [4, 'คธญรษ' + 'ะโัิ'],
  [5, 'ฉฌณนมหฎฮฬ' + 'ึ'],
  [6, 'จลวอ' + 'ใ'],
  [7, 'ซศส' + 'ีื' + '๊'],
  [8, 'ยผฝพฟ' + '็'],
  [9, 'ฏฐ' + 'ไ' + '์'],
]
const THAI_VALUE: Record<string, number> = {}
for (const [v, chars] of ROWS) for (const c of chars) THAI_VALUE[c] = v
export const THAI_TABLE = ROWS.map(([v, chars]) => ({ value: v, chars: [...chars] }))

/** Thai letters with no agreed value in the common tables (left out of the sum, and shown). */
const isThaiLetter = (c: string) => /[ก-๎]/.test(c) && !/[๐-๙]/.test(c)

interface ThaiWord {
  word: string
  letters: { ch: string; value: number }[]
  total: number
}

export interface ThaiName {
  words: ThaiWord[]
  total: number
  /** Characters that have no value in the table, such as ฅ, ฦ or ๆ. */
  skipped: string[]
}

/** Normalises นิคหิต + สระอา typed as two marks into สระอำ. */
export const norm = (s: string) => s.normalize('NFC').replace(/ํา/g, 'ำ')

export function thaiName(name: string): ThaiName | null {
  const words = norm(name)
    .split(/\s+/)
    .map((w) => [...w].filter((c) => /[฀-๿]/.test(c)).join(''))
    .filter(Boolean)
  if (!words.length) return null
  const skipped = new Set<string>()
  const out = words.map((word): ThaiWord => {
    const letters = [...word]
      .filter((ch) => {
        if (THAI_VALUE[ch]) return true
        if (isThaiLetter(ch)) skipped.add(ch)
        return false
      })
      .map((ch) => ({ ch, value: THAI_VALUE[ch] }))
    return { word, letters, total: letters.reduce((a, l) => a + l.value, 0) }
  })
  return { words: out, total: out.reduce((a, w) => a + w.total, 0), skipped: [...skipped] }
}

// ---------- กาลกิณี letters ----------

/** Thai letters of each weekday planet in ทักษา. Group 1 (Sun) is all vowels and อ. */
export const PLANET_LETTERS: Record<S.DayPlanet, string> = {
  1: 'อะาำิีึืุูเแโใไัฤฦ',
  2: 'กขฃคฅฆง',
  3: 'จฉชซฌญ',
  4: 'ฎฏฐฑฒณ',
  5: 'บปผฝพฟภม',
  6: 'ศษสหฬฮ',
  7: 'ดตถทธน',
  8: 'ยรลว',
}

/** The ทักษา group (the weekday planet) a Thai letter or vowel belongs to; undefined for tone marks and signs that no group holds. */
export function letterGroup(ch: string): S.DayPlanet | undefined {
  for (const k of Object.keys(PLANET_LETTERS)) {
    const p = Number(k) as S.DayPlanet
    if (PLANET_LETTERS[p].includes(ch)) return p
  }
  return undefined
}

export interface Kalakini {
  dayTh: string
  planet: S.DayPlanet
  letters: string
  /** Kalakini letters found in the name. */
  found: string[]
}

/** The กาลกิณี (misfortune) letters for a birth day and which of them appear in a Thai name. */
export function kalakini(name: string, birth: { year: number; month: number; day: number }, time: { hour: number; minute: number } | null): Kalakini {
  const t = time ? S.birthTaksa(birth, time.hour, time.minute) : S.birthTaksa(birth)
  const planet = t.places['กาลกิณี']
  const letters = PLANET_LETTERS[planet]
  const found = [...new Set([...norm(name)].filter((c) => letters.includes(c)))]
  return { dayTh: t.dayTh, planet, letters, found }
}

// ---------- Phone numbers and car plates ----------

export interface PhoneCheck {
  digits: string
  total: number
  /** Adjacent pairs of the last seven digits. */
  pairs: string[]
}

/**
 * The common Thai method for a mobile number: add all ten digits, and read the six adjacent
 * pairs of the last seven digits (the three-digit prefix belongs to the network, not to you).
 */
export function phoneCheck(input: string): PhoneCheck | null {
  const digits = toArabic(input).replace(/\D/g, '')
  if (digits.length < 7) return null
  const total = [...digits].reduce((a, c) => a + Number(c), 0)
  const tail = digits.slice(-7)
  const pairs = Array.from({ length: 6 }, (_, i) => tail.slice(i, i + 2))
  return { digits, total, pairs }
}

export interface PlateCheck {
  letters: { ch: string; value: number }[]
  digits: string
  total: number
}

/** Car plate: the Thai letters by the letter table plus every digit, added together. The province is not counted. */
export function plateCheck(input: string): PlateCheck | null {
  const s = toArabic(norm(input))
  const letters = [...s].filter((c) => THAI_VALUE[c]).map((ch) => ({ ch, value: THAI_VALUE[ch] }))
  const digits = s.replace(/\D/g, '')
  if (!digits && !letters.length) return null
  const total = letters.reduce((a, l) => a + l.value, 0) + [...digits].reduce((a, c) => a + Number(c), 0)
  return { letters, digits, total }
}

export const toArabic = (s: string) => s.replace(/[๐-๙]/g, (c) => String(c.charCodeAt(0) - 0x0e50))

/** Normalise a pair to its smaller-first key, as pair tables list reversed pairs together. */
export const pairKey = (p: string) => (p[0] <= p[1] ? p : p[1] + p[0])
