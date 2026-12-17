// The Lucky names and numbers page's working (ROADMAP J6).
import { describe, expect, it } from 'vitest'
import { THAI_PAIR_TH, THAI_TOTAL_TH } from '../../arts/numerology/thaiTexts.th.ts'
import { BIRTH_DAYS, digitRoot, goodDigits, kalakiniDigit, lettersByPlace, overall, readName, readPhone, readPlate } from './check.ts'
import { NAMES_WORDS } from '../../pages/names/words.ts'

describe('the birth day’s letters and digits', () => {
  it('gives the bad-luck digit of each birth day as Thairath lists it', () => {
    // Sunday 6, Monday 1, Tuesday 2, Wednesday 3, Wednesday night 5, Thursday 7, Friday 8, Saturday 4.
    expect(BIRTH_DAYS.map(kalakiniDigit)).toEqual([6, 1, 2, 3, 5, 7, 8, 4])
  })
  it('gives Sunday’s helpful digits: power 3, luck 4, support 8', () => {
    expect(goodDigits(1)).toEqual([3, 4, 8])
  })
  it('gives the bad-luck letters each naming list gives', () => {
    const bad = (d: Parameters<typeof lettersByPlace>[0]) => lettersByPlace(d).find((r) => r.place === 'กาลกิณี')!.letters.join('')
    expect(bad(1)).toBe('ศษสหฬฮ') // Sunday
    expect(bad(3)).toBe('กขฃคฅฆง') // Tuesday
    expect(bad(8)).toBe('บปผฝพฟภม') // Wednesday night
    expect(bad(5)).toBe('ดตถทธน') // Thursday
    expect(bad(6)).toBe('ยรลว') // Friday
    expect(bad(7)).toBe('ฎฏฐฑฒณ') // Saturday
  })
  it('adds digits down to one', () => {
    expect(digitRoot(46)).toBe(1)
    expect(digitRoot(9)).toBe(9)
    expect(digitRoot(99)).toBe(9)
  })
})

describe('a name', () => {
  it('finds the bad-luck letters for the birth day, each once', () => {
    const r = readName('สมศักดิ์ ศรีสุข', 1)! // Sunday: ศ ษ ส ห ฬ ฮ
    expect(r.bad).toEqual(['ส', 'ศ'])
  })
  it('counts the vowels as the Sun’s letters, so Monday-born names avoid them', () => {
    expect(readName('สมชาย', 2)!.bad).toEqual(['า'])
    expect(readName('สมชย', 2)!.bad).toEqual([])
    expect(readName('มานี', 2)!.bad).toEqual(['า', 'ี'])
  })
  it('takes the first consonant, past a leading vowel', () => {
    const r = readName('เกศ', 4)!
    expect(r.first?.ch).toBe('ก')
    expect(r.letters.map((l) => l.ch)).toEqual(['เ', 'ก', 'ศ'])
  })
  it('leaves tone marks out of the letters but keeps the name’s number', () => {
    const r = readName('น้ำ', 1)!
    expect(r.letters.map((l) => l.ch)).toEqual(['น', 'ำ'])
    expect(r.number?.total).toBe(5 + 2 + 1)
  })
  it('gives nothing for a name with no Thai letter', () => {
    expect(readName('Somchai', 1)).toBeNull()
  })
})

describe('a phone number and a car plate', () => {
  it('adds every digit and reads six pairs of the last seven', () => {
    const r = readPhone('081-234-5678', null)!
    expect(r.total).toBe(44)
    expect(r.pairs.map((p) => p.pair)).toEqual(['23', '34', '45', '56', '67', '78'])
    expect(r.counts.good + r.counts.mixed + r.counts.bad).toBe(6)
    expect(r.kalakini).toBeNull()
  })
  it('finds the bad-luck digit for the birth day', () => {
    expect(readPhone('0812345678', 1)!.kalakini).toMatchObject({ digit: 6, found: true }) // Sunday: 6
    expect(readPhone('0899999999', 1)!.kalakini).toMatchObject({ found: false })
  })
  it('counts a plate both ways and finds the owner’s bad-luck letters', () => {
    const r = readPlate('1กข 4567', 3)! // Tuesday: ก ข ค ฆ ง, digit 2
    expect(r.digitTotal).toBe(1 + 4 + 5 + 6 + 7)
    expect(r.total).toBe(26) // Wongnai's own worked example: 1 + ก 1 + ข 2 + 22
    expect(r.badLetters).toEqual(['ก', 'ข'])
  })
  it('grades all good as good and half weak as weak', () => {
    expect(overall(['good', 'good'])).toBe('good')
    expect(overall(['good', 'bad'])).toBe('bad')
    expect(overall(['good', 'mixed', 'bad'])).toBe('mixed')
  })
})

describe('the words', () => {
  it('has every total and pair meaning in Thai', () => {
    for (let i = 1; i <= 100; i++) expect(THAI_TOTAL_TH[i]).toBeDefined()
    expect(NAMES_WORDS.th.pair).toBe(THAI_PAIR_TH)
  })
  it('names every birth day and place in both languages', () => {
    for (const lang of ['en', 'th'] as const) {
      const w = NAMES_WORDS[lang]
      for (const d of BIRTH_DAYS) expect(w.day[d]).toBeTruthy()
      for (const r of lettersByPlace(1)) expect(w.place[r.place].name && w.place[r.place].means).toBeTruthy()
    }
  })
})
