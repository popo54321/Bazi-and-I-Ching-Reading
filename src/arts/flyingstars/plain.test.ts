import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { Reading } from '../../reading/types.ts'
import { solarYearMonth, type Star } from '../../core/luoshu/index.ts'
import { kuaProfile } from './flyingstars.ts'
import type { Home } from './home.ts'
import { flyingStarsReading } from './reading.ts'

const BANNED = [
  'Gua', 'Kua', 'trigram', 'mountain star', 'facing star', 'base star', 'period', 'Five Yellow', 'Sickness Star',
  'Grand Duke', 'Three Killings', 'Year Breaker', 'Month Breaker', 'Eight Mansions', 'Flying Star', 'Flying Stars',
  'qi', 'sector', 'sectors', 'formation', 'star', 'stars', 'natal', 'Life Breath', 'Heavenly Doctor', 'Total Loss',
  'palace', 'element', 'East group', 'West group',
]

const po: ChartInput = {
  date: { year: 1994, month: 4, day: 15 },
  time: { hour: 9, minute: 31 },
  timeZone: 'Asia/Bangkok',
  longitude: 100.5,
  latitude: 13.75,
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
}
const london: ChartInput = { ...po, date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5, gender: 'female' }
const tokyo: ChartInput = { ...po, date: { year: 2000, month: 2, day: 29 }, time: { hour: 5, minute: 45 }, timeZone: 'Asia/Tokyo', longitude: 139.7, latitude: 35.7, gender: 'male' }
const today = new Date('2026-12-15T05:00:00Z')
const kuaOf = (i: ChartInput) => kuaProfile(solarYearMonth(computeChart(i).utcMillis).year, i.gender as 'male' | 'female')

function check(r: Reading) {
  expect(plainProblems(r, BANNED)).toEqual([])
  for (const s of r.sections) {
    expect(s.plainTitle, s.id).toBeTruthy()
    expect(s.plain?.length, s.id).toBeGreaterThan(0)
    for (const p of s.plain!) {
      expect(p.trim().length, s.id).toBeGreaterThan(0)
      expect(p.split(/(?<=[.!?])\s+/).length, `${s.id}: ${p}`).toBeLessThanOrEqual(3)
      expect(p, s.id).not.toMatch(/ [-–—] |undefined|NaN/)
    }
  }
  return r
}

describe('plain-English Flying Stars reading', () => {
  const flat: Home = { id: 'f', name: 'The flat', facing: 180, period: 8, year: 2010 }
  const house: Home = { id: 'h', name: 'Family house', facing: 52, period: 7, year: 1998 }
  it('reads Po, with and without a home', () => {
    const k = kuaOf(po)
    const r = check(flyingStarsReading({ kua: k, homes: [flat], today }))
    expect(r.plainHeadline).toContain('like the open sky')
    check(flyingStarsReading({ kua: k, homes: [], today }))
  })
  it('gives different text for different people and homes', () => {
    const a = check(flyingStarsReading({ kua: kuaOf(london), homes: [house], today }))
    const b = check(flyingStarsReading({ kua: kuaOf(tokyo), homes: [flat, house], today }))
    const p = check(flyingStarsReading({ kua: kuaOf(po), homes: [flat], today }))
    expect(new Set([a.plainHeadline, b.plainHeadline, p.plainHeadline]).size).toBe(3)
    expect(a.sections[0].plain).not.toEqual(p.sections[0].plain)
  })
  it('covers every personal number, including the tie-break case', () => {
    let tie = 0
    for (let y = 1950; y < 2010; y++) {
      for (const g of ['male', 'female'] as const) {
        const k = kuaProfile(y, g)
        if (k.raw === 5) tie++
        check(flyingStarsReading({ kua: k, homes: [], today }))
      }
    }
    expect(tie).toBeGreaterThan(0)
  })
  it('covers every facing, every era and every month', () => {
    const k = kuaOf(london)
    for (let period = 1; period <= 9; period++) {
      for (let facing = 0; facing < 360; facing += 3.75) {
        const home: Home = { id: 'x', name: 'Home', facing, period: period as Star }
        check(flyingStarsReading({ kua: k, homes: [home], today }))
      }
    }
    for (let m = 0; m < 12; m++) check(flyingStarsReading({ kua: k, homes: [flat, house], today: new Date(Date.UTC(2027, m, 20)) }))
  })
})
