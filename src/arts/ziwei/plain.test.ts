import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { BRANCHES } from '../../core/ganzhi/index.ts'
import { ziweiReading } from './reading.ts'
import { buildZiwei, ziweiChart, type ZiweiChart } from './chart.ts'

const BANNED = [
  'palace', 'palaces', 'star', 'stars', 'trine', 'trines', 'bureau', 'transformation', 'transformations',
  'Zi Wei', 'Ziwei', 'Dou Shu', 'nominal', 'stem', 'branch', 'Hua', 'Wu Qu', 'Lian Zhen', 'chart', 'pattern',
  'patterns', 'decade', 'Prosperity', 'Obstacle', 'trigram',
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
const lateNight: ChartInput = { ...po, date: { year: 2000, month: 8, day: 16 }, time: { hour: 23, minute: 30 } }
const toddler: ChartInput = { ...po, date: { year: 2024, month: 6, day: 1 }, time: { hour: 14, minute: 0 }, gender: 'female' }
const today = new Date('2026-12-15T05:00:00Z')

const chartOf = (i: ChartInput) => ziweiChart(computeChart(i))!

function check(c: ZiweiChart) {
  const r = ziweiReading(c, today)
  expect(plainProblems(r, BANNED)).toEqual([])
  for (const s of r.sections) {
    expect(s.plainTitle, s.id).toBeTruthy()
    expect(s.plain?.length, s.id).toBeGreaterThan(0)
    for (const p of s.plain!) {
      expect(p.trim().length, s.id).toBeGreaterThan(0)
      expect(p.split(/(?<=[.!?])\s+/).length, `${s.id}: ${p}`).toBeLessThanOrEqual(3)
      expect(p, s.id).not.toMatch(/ [-–—] |undefined/)
    }
  }
  return r
}

describe('plain-English Zi Wei reading', () => {
  it('reads Po’s chart plainly', () => {
    const r = check(chartOf(po))
    expect(r.plainHeadline).toMatch(/^You are adaptable, and at heart a mix of /)
  })
  it('reads other charts plainly, with different text', () => {
    const a = check(chartOf(london))
    const b = check(chartOf(tokyo))
    const p = check(chartOf(po))
    expect(new Set([a.plainHeadline, b.plainHeadline, p.plainHeadline]).size).toBe(3)
    expect(a.sections.find((s) => s.id === 'life')!.plain).not.toEqual(p.sections.find((s) => s.id === 'life')!.plain)
  })
  it('covers a late-night birth and a young child', () => {
    check(chartOf(lateNight))
    const kid = check(chartOf(toddler))
    expect(kid.sections.find((s) => s.id === 'decade')?.plainTitle).toBe('Your early childhood years')
  })
  it('covers every kind of chart: all hours, many days and both sexes', () => {
    let empty = 0
    for (const yearStem of ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const) {
      for (let h = 0; h < 12; h++) {
        for (const lunarDay of [1, 9, 17, 25]) {
          const c = buildZiwei({ yearStem, yearBranch: BRANCHES[(h + lunarDay) % 12] as never, lunarMonth: (h % 12) + 1, isLeap: false, lunarDay, hourBranch: BRANCHES[h] as never, gender: h % 2 ? 'female' : 'male', lunarYear: 1980 + h })
          if (!c.palaces[c.ming].stars.some((s) => s.kind === 'main')) empty++
          check(c)
        }
      }
    }
    expect(empty).toBeGreaterThan(0)
  })
})
