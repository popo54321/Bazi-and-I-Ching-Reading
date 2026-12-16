import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { thaiChart } from './thai.ts'
import { thaiReading } from './reading.ts'

const BANNED = [
  'lagna', 'rising', 'ascendant', 'house', 'houses', 'lord', 'nakshatra', 'mansion', 'taksa', 'maha', 'tanusesh', 'dasha',
  'retrograde', 'exalted', 'detriment', 'dignity', 'sidereal', 'zodiac', 'transit', 'aspect', 'kendra', 'sub-period',
  'Rahu', 'Ketu', 'Uranus', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Sun', 'planet', 'planets',
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
]

const base = { gender: 'female' as const, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const charts: Record<string, ChartInput> = {
  po: { ...base, gender: 'male', date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75 },
  london: { ...base, date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.1278, latitude: 51.5074 },
  tokyo: { ...base, date: { year: 2000, month: 2, day: 29 }, time: { hour: 5, minute: 45 }, timeZone: 'Asia/Tokyo', longitude: 139.69, latitude: 35.68 },
  wedNight: { ...base, date: { year: 1991, month: 7, day: 17 }, time: { hour: 20, minute: 15 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75 },
  bangkokNoPlace: { ...base, date: { year: 1975, month: 1, day: 5 }, time: { hour: 14, minute: 0 }, timeZone: 'Asia/Bangkok' },
  noPlace: { ...base, date: { year: 1982, month: 8, day: 21 }, time: { hour: 11, minute: 0 }, timeZone: 'Europe/Paris' },
  noTime: { ...base, date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok' },
}
const today = new Date('2026-12-15T05:00:00Z')
const readings = Object.fromEntries(Object.entries(charts).map(([k, v]) => [k, thaiReading(thaiChart(computeChart(v), today))]))

describe('Thai reading in plain English', () => {
  for (const [k, r] of Object.entries(readings)) {
    it(`is plain for ${k}`, () => {
      expect(plainProblems(r, BANNED)).toEqual([])
      for (const s of r.sections) {
        expect(s.plainTitle, s.id).toBeTruthy()
        expect(s.plain?.length, s.id).toBeGreaterThan(0)
        for (const p of s.plain!) expect(p, s.id).not.toMatch(/ [-–—] |—|–|\bundefined\b|\bNaN\b/)
      }
    })
  }
  it('changes with the chart', () => {
    expect(readings.po.plainHeadline).toContain('Friday')
    expect(readings.wedNight.plainHeadline).toContain('Wednesday evening')
    expect(readings.po.plainHeadline).not.toEqual(readings.london.plainHeadline)
    const core = (k: string) => readings[k].sections.find((s) => s.id === 'core')!.plain!.join(' ')
    expect(core('po')).not.toEqual(core('tokyo'))
  })
  it('covers the optional sections', () => {
    const ids = new Set(Object.values(readings).flatMap((r) => r.sections.map((s) => s.id)))
    for (const id of ['core', 'lord', 'planets', 'strength', 'relations', 'houses', 'tanusesh', 'moon', 'taksa', 'periods', 'transits', 'advice']) expect(ids).toContain(id)
  })
  it('keeps the verdict of the detail', () => {
    for (const r of Object.values(readings)) {
      const lord = r.sections.find((s) => s.id === 'lord')
      if (!lord) continue
      const text = lord.plain!.join(' ')
      if (lord.tone === 'favourable') expect(text).toContain('strong')
      if (lord.tone === 'challenging') expect(text).toContain('weaker')
    }
  })
})
