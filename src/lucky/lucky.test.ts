import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../chart/engine/chart.ts'
import { chineseLuck } from '../arts/bazi/lucky.ts'
import { thaiDayLuck, thaiPersonLuck } from '../arts/thai/lucky.ts'
import { vedicLuck } from '../arts/vedic/lucky.ts'
import { dayLuck, personLuck } from './forPerson.ts'
import { gdPerson } from '../calendar/gooddays/person.ts'

const row = (rows: { occasion: { en: string }; colours: { name: { en: string } }[] }[], start: string) => rows.find((r) => r.occasion.en.startsWith(start))!.colours.map((c) => c.name.en)

describe('lucky colours', () => {
  it('matches the Thai newspaper chart of the day', () => {
    const mon = thaiDayLuck(2).rows
    expect(row(mon, 'Work')).toEqual(['green'])
    expect(row(mon, 'Money')).toEqual(['purple'])
    expect(row(mon, 'Avoid')).toEqual(['red'])
    expect(row(thaiDayLuck(1).rows, 'Avoid')).toEqual(['light blue'])
    expect(row(thaiDayLuck(7).rows, 'Avoid')).toEqual(['green'])
  })

  it('adds the person’s own กาลกิณี colour to the day', () => {
    const r = thaiDayLuck(2, 3).rows.at(-1)!
    expect(r.avoid).toBe(true)
    expect(r.numbers).toEqual([2]) // Tuesday-born: the Moon is กาลกิณี, so no yellow
    expect(thaiPersonLuck(3).rows).toHaveLength(8)
  })

  it('takes Chinese colours from the favourable elements', () => {
    const l = chineseLuck('Wood', { label: 'Weak', supportPercent: 30, season: { branch: '酉', element: 'Metal', supports: false, state: '死' }, favourable: ['Water', 'Wood'], unfavourable: ['Metal', 'Earth'], reasoning: [] }, 'male')
    expect(l.rows[0].numbers).toEqual([1, 6])
    // Wealth (Earth) is unfavourable for a weak Wood, so money points back to Water first.
    expect(l.rows.find((r) => r.occasion.en.startsWith('Money'))!.numbers).toEqual([1, 6])
    expect(l.rows.at(-1)!.avoid).toBe(true)
  })

  it('reads Hindu colours from the house lords and never avoids the lagna lord', () => {
    const aries = vedicLuck(0, true)
    expect(aries.rows[0].numbers).toEqual([9]) // Mars
    const avoid = aries.rows.find((r) => r.avoid)
    expect(avoid?.numbers).not.toContain(9)
  })

  it('builds every art for a person and for a day without gaps', () => {
    const chart = computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' } as ChartInput)
    const list = personLuck(chart)
    expect(list.map((l) => l.art)).toEqual(['thai', 'bazi', 'vedic', 'western', 'ninestar', 'numerology'])
    for (const l of list) for (const r of l.rows) {
      expect(r.colours.length, `${l.art} ${r.occasion.en}`).toBeGreaterThan(0)
      for (const t of [r.occasion, ...r.colours.map((c) => c.name), ...(r.why ? [r.why] : [])]) {
        expect(t.th, t.en).toBeTruthy()
        expect(`${t.en} ${t.th}`).not.toMatch(/undefined|NaN/)
      }
    }
    const day = dayLuck({ year: 2026, month: 12, day: 16 }, 3, gdPerson(chart))
    expect(day.map((l) => l.art)).toEqual(['thai', 'bazi', 'vedic', 'numerology'])
    for (const l of day) for (const r of l.rows) {
      expect(r.colours.length, `${l.art} ${r.occasion.en}`).toBeGreaterThan(0)
      for (const t of [l.basis, r.occasion, ...r.colours.map((c) => c.name), ...(r.why ? [r.why] : [])]) {
        expect(t.th, t.en).toBeTruthy()
        expect(`${t.en} ${t.th}`).not.toMatch(/undefined|NaN/)
      }
    }
  })

  it('makes Today personal: two people on the same day get different colours', () => {
    const base = { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }
    const a = gdPerson(computeChart({ ...base, date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 } } as ChartInput))
    const b = gdPerson(computeChart({ ...base, date: { year: 1988, month: 9, day: 6 }, time: { hour: 22, minute: 5 } } as ChartInput))
    for (let wd = 0; wd < 7; wd++) {
      const date = { year: 2026, month: 12, day: 13 + wd }
      const da = dayLuck(date, wd, a)
      const db = dayLuck(date, wd, b)
      expect(JSON.stringify(da)).not.toEqual(JSON.stringify(db))
      // The Thai rows come from each person's own ทักษา, never the general day chart.
      expect(da[0].title.en).toBe('Thai colours for you today')
      // The day's กาลกิณี colour is never offered as a colour to wear.
      const todayBad = da[0].rows[da[0].rows.length - 1]
      expect(todayBad.avoid).toBe(true)
    }
    const general = dayLuck({ year: 2026, month: 12, day: 16 }, 3, null)
    expect(general.map((l) => l.art)).toEqual(['thai', 'vedic'])
  })
})
