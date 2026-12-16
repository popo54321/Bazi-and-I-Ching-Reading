import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import {
  ageOn,
  chaldeanBirth,
  chaldeanName,
  cycleLabel,
  dateNumbers,
  essenceAt,
  isVowelAt,
  label,
  nameNumbers,
  nameParts,
  personalDay,
  personalMonth,
  personalYear,
  reduce,
  transitAt,
  universalDay,
  universalYear,
} from './numerology.ts'
import { kalakini, phoneCheck, plateCheck, thaiName } from './thaiNumbers.ts'
import { numerologyChart, numerologyReading, numerologyText } from './reading.ts'
import { THAI_PAIR, THAI_TOTAL } from './thaiTexts.ts'
import { cheiroCompound } from './texts.ts'

describe('reduction, master numbers and karmic debt', () => {
  it('keeps 11, 22 and 33 and records karmic debts on the way down', () => {
    expect(reduce(29)).toMatchObject({ value: 11, master: true })
    expect(reduce(22).value).toBe(22)
    expect(reduce(33).value).toBe(33)
    expect(reduce(29, false).value).toBe(2)
    expect(reduce(19)).toMatchObject({ value: 1, chain: [19, 10, 1], karmic: 19 })
    expect(reduce(49)).toMatchObject({ value: 4, karmic: 13 })
    expect(reduce(14).karmic).toBe(14)
    expect(reduce(16).karmic).toBe(16)
    expect(reduce(31).karmic).toBeUndefined()
    expect(label(reduce(31))).toBe('31/4')
    expect(label(reduce(29))).toBe('11/2')
  })
})

describe('Life Path, Decoz examples', () => {
  // Hans Decoz, worldnumerology.com/numerology-life-path (retrieved December 2026).
  it('12 August 1990 gives 3', () => {
    expect(dateNumbers({ year: 1990, month: 8, day: 12 }).lifePath).toMatchObject({ compound: 12, value: 3 })
  })
  it('22 November 1983 keeps the master month and day: 11 + 22 + 3 = 36, Life Path 9', () => {
    const d = dateNumbers({ year: 1983, month: 11, day: 22 })
    expect([d.month.value, d.day.value, d.year.value]).toEqual([11, 22, 3])
    expect(d.lifePath).toMatchObject({ compound: 36, value: 9 })
  })
  it('15 October 1998 reveals karmic debt 16: 1 + 6 + 9 = 16/7', () => {
    const lp = dateNumbers({ year: 1998, month: 10, day: 15 }).lifePath
    expect(lp).toMatchObject({ compound: 16, value: 7, karmic: 16 })
  })
})

describe('Pinnacles, Decoz example', () => {
  // worldnumerology.com/numerology-pinnacles: born 15 May 1949, pinnacles 11, 11, 22 and 1.
  it('keeps master numbers in the pinnacles', () => {
    const d = dateNumbers({ year: 1949, month: 5, day: 15 })
    expect(d.pinnacles.map((p) => p.number.value)).toEqual([11, 11, 22, 1])
    expect(d.challenges.map((c) => c.number.value)).toEqual([1, 1, 0, 0])
  })
  it('first pinnacle ends at 36 minus the Life Path (single digit)', () => {
    const d = dateNumbers({ year: 1949, month: 5, day: 15 }) // Life Path 16/7
    expect(d.pinnacles[0]).toMatchObject({ from: 0, to: 29 })
    expect(d.pinnacles[3]).toMatchObject({ from: 47, to: null })
  })
})

describe('Name numbers, Decoz workshop example (Tom Cruise)', () => {
  // Hans Decoz, Numerology Workshop part 2 and part 3 (worldnumerology.com): Thomas Cruise
  // Mapother IV, born 3 July 1962. Names reduce to 22, 3 and 6: Expression 31/4, Balance 9,
  // no Karmic Lessons, Hidden Passion 1, Subconscious Self 9; at age 20 the transits are A, I, H
  // (Essence 18/9) and ages 22 and 23 carry the 19 karmic debt.
  const n = nameNumbers('Thomas Cruise Mapother IV')!
  it('drops the suffix and reduces each name on its own', () => {
    expect(n.parts.map((p) => p.part)).toEqual(['THOMAS', 'CRUISE', 'MAPOTHER'])
    expect(n.parts.map((p) => p.allR.value)).toEqual([22, 3, 6])
    expect(label(n.expression)).toBe('31/4')
  })
  it('gives Balance, Karmic Lessons, Hidden Passion and Subconscious Self', () => {
    expect(n.balance.value).toBe(9)
    expect(n.karmicLessons).toEqual([])
    expect(n.hiddenPassion).toEqual([1])
    expect(n.subconscious).toBe(9)
  })
  it('gives the Life Path 19/1 with karmic debt 19', () => {
    expect(dateNumbers({ year: 1962, month: 7, day: 3 }).lifePath).toMatchObject({ compound: 19, value: 1, karmic: 19 })
  })
  it('gives the transits and Essence', () => {
    const e = essenceAt(n.parts.map((p) => p.part), 20)!
    expect([e.physical.letter, e.mental.letter, e.spiritual.letter]).toEqual(['A', 'I', 'H'])
    expect(e.mental.from).toBe(15)
    expect(label(e.essence)).toBe('18/9')
    expect(essenceAt(n.parts.map((p) => p.part), 22)!.essence.karmic).toBe(19)
    expect(essenceAt(n.parts.map((p) => p.part), 23)!.essence.karmic).toBe(19)
    expect(transitAt('THOMAS', 0)).toMatchObject({ letter: 'T', from: 0, to: 2 })
    expect(transitAt('THOMAS', 22)).toMatchObject({ letter: 'T', from: 22, to: 24 })
  })
  it('Jonathan reduces to the master 11 inside the Expression 13/4 (karmic debt 13)', () => {
    const j = nameNumbers('Jonathan Peter Hancock')!
    expect(j.parts[0].allR.value).toBe(11)
    expect(label(j.expression)).toBe('13/4')
    expect(j.expression.karmic).toBe(13)
  })
})

describe('the Y rule', () => {
  it('follows the common rule', () => {
    const y = (w: string) => isVowelAt(w, w.indexOf('Y'))
    expect(['LYNN', 'MARY', 'BRYAN', 'WYATT'].map(y)).toEqual([true, true, true, true])
    expect(['MURRAY', 'MALONEY', 'YOLANDA'].map(y)).toEqual([false, false, false])
    expect(isVowelAt('MARY', 3, 'consonant')).toBe(false)
  })
  it('handles accents and punctuation', () => {
    expect(nameParts("  José  O'Brien-Smith Jr. ")).toEqual(['JOSE', 'OBRIENSMITH'])
  })
})

describe('Personal and Universal cycles', () => {
  it('Universal Year 2026 is 1 and the personal cycles add on', () => {
    expect(universalYear(2026).value).toBe(1)
    const b = { year: 1994, month: 4, day: 15 }
    expect(cycleLabel(personalYear(b, 2026))).toBe('11/2')
    expect(personalYear(b, 2027).value).toBe(3)
    expect(personalMonth(b, 2026, 12).value).toBe(5)
    expect(personalDay(b, 2026, 12, 15).value).toBe(2)
    expect(universalDay(2026, 12, 15).value).toBe(1)
  })
  it('the year one turns 36 minus the Life Path is a 9 Personal Year', () => {
    const b = { year: 1994, month: 4, day: 15 }
    expect(personalYear(b, 1994 + 30).value).toBe(9)
  })
})

describe('Chaldean (Cheiro)', () => {
  it('uses the Chaldean table and Cheiro’s compounds', () => {
    // A1 L3 B2 E5 R2 T4 = 17, Cheiro's Star of the Magi.
    expect(chaldeanName('Albert')).toMatchObject({ total: 17, compound: 17, single: 8 })
    expect(cheiroCompound(19)?.symbol).toContain('Prince of Heaven')
    expect(cheiroCompound(42)?.text).toContain('read as 24')
    expect(chaldeanBirth({ year: 1994, month: 4, day: 15 })).toMatchObject({ birthNumber: 6, destinyCompound: 33, destiny: 6 })
  })
  it('reduces totals over 52', () => {
    expect(chaldeanName('Mmmmmmmmmmmmmmmm')!.compound).toBe(10) // 64 -> 10
  })
})

describe('Thai เลขศาสตร์', () => {
  it('reproduces the worked examples of sinsae.com and boonbaramee.com', () => {
    // sinsae.com: ปิยปราชญ์ = 36, วัจนะประสิทธิ์ = 64, total 100.
    const a = thaiName('ปิยปราชญ์ วัจนะประสิทธิ์')!
    expect(a.words.map((w) => w.total)).toEqual([36, 64])
    expect(a.total).toBe(100)
    // boonbaramee.com: มิลิน = 24, ถิ่นไทใจดี = 41, total 65.
    const b = thaiName('มิลิน ถิ่นไทใจดี')!
    expect(b.words.map((w) => w.total)).toEqual([24, 41])
    expect(b.total).toBe(65)
    expect(b.skipped).toEqual([])
  })
  it('reads plates and phone numbers', () => {
    // sinsae.com plate examples: ศว 1212 = 19, ศศ 5959 = 42.
    expect(plateCheck('ศว 1212')!.total).toBe(19)
    expect(plateCheck('ศศ 5959')!.total).toBe(42)
    // muutelu.com: 089-456-5924 adds to 52; pairs 45 56 65 59 92 24.
    expect(phoneCheck('089-456-5924')).toMatchObject({ total: 52, pairs: ['45', '56', '65', '59', '92', '24'] })
  })
  it('has a meaning for every total to 100 and every pair', () => {
    for (let i = 1; i <= 100; i++) expect(THAI_TOTAL[i]).toBeDefined()
    for (let i = 0; i <= 99; i++) {
      const s = String(i).padStart(2, '0')
      const k = s[0] <= s[1] ? s : s[1] + s[0]
      expect(THAI_PAIR[k]).toBeDefined()
    }
  })
  it('finds the กาลกิณี letters for the birth day', () => {
    // Friday birth: the Misfortune planet is Rahu, letters ย ร ล ว.
    const k = kalakini('กมล', { year: 1994, month: 4, day: 15 }, { hour: 9, minute: 31 })
    expect(k.planet).toBe(8)
    expect(k.found).toEqual(['ล'])
  })
})

describe("Po's numbers", () => {
  const po = computeChart({
    date: { year: 1994, month: 4, day: 15 },
    time: { hour: 9, minute: 31 },
    timeZone: 'Asia/Bangkok',
    longitude: 100.5,
    latitude: 13.75,
    gender: 'male',
    useTrueSolarTime: false,
    ziHourRule: 'next-day',
  })
  const today = new Date('2026-12-15T05:00:00Z')
  it('date numbers', () => {
    const d = dateNumbers({ year: 1994, month: 4, day: 15 })
    expect(d.lifePath).toMatchObject({ compound: 15, value: 6 })
    expect(d.birthday.value).toBe(6)
    expect(d.attitude).toMatchObject({ value: 1, karmic: 19 })
    expect(d.pinnacles.map((p) => [p.number.value, p.from, p.to])).toEqual([
      [1, 0, 30],
      [11, 30, 39],
      [3, 39, 48],
      [9, 48, null],
    ])
    expect(d.challenges.map((c) => c.number.value)).toEqual([2, 1, 1, 1])
    expect(ageOn(d.birth, { year: 2026, month: 12, day: 15 })).toBe(32)
  })
  it('builds a full reading and copy text', () => {
    const c = numerologyChart(po, { birth: 'Thomas Cruise Mapother', current: 'Tom Cruise', thai: 'มิลิน ถิ่นไทใจดี' }, today)
    const r = numerologyReading(c)
    expect(r.sections.length).toBeGreaterThan(10)
    const ids = r.sections.map((s) => s.id)
    expect(ids).toEqual(expect.arrayContaining(['core', 'lifepath', 'expression', 'soul', 'timing', 'pinnacles', 'chaldean', 'thai', 'advice']))
    expect(r.headline).toContain('Life Path 15/6')
    const t = numerologyText(c, 'Po')
    expect(t).toContain('Life Path: 15/6')
    expect(t).toContain('Personal Year 2026: 11/2')
    for (const s of r.sections) for (const p of s.paragraphs) expect(p).not.toMatch(/undefined|NaN/)
  })
  it('works with a date only', () => {
    const c = numerologyChart(po, {}, today)
    const r = numerologyReading(c)
    expect(r.sections.find((s) => s.id === 'name-needed')).toBeDefined()
  })
})

describe('numerology calendar', () => {
  it('marks Personal Days against the Life Path', async () => {
    const { numerologyMonth, dayFeel } = await import('./calendarDays.ts')
    const birth = { year: 1994, month: 4, day: 15 }
    const days = numerologyMonth(2026, 12, { birth, date: dateNumbers(birth) })
    expect(days).toHaveLength(31)
    expect(days[14]).toMatchObject({ ud: { value: 1 }, pd: { value: 2, master: 11 } })
    expect(days.filter((d) => d.feel === 'mine').every((d) => d.pd!.value === 6)).toBe(true)
    expect(dayFeel(6, 6, 1)).toBe('mine')
    expect(dayFeel(3, 6, 1)).toBe('good')
    expect(dayFeel(1, 6, 1)).toBe('test')
    expect(dayFeel(2, 6, 1)).toBe('neutral')
  })
})
