import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { westernChart } from './western.ts'
import { westernReading } from './reading.ts'

const BANNED = [
  'ascendant', 'rising', 'descendant', 'midheaven', 'house', 'houses', 'cusp', 'aspect', 'aspects', 'conjunction', 'opposition', 'trine', 'sextile', 'quincunx',
  'retrograde', 'transit', 'transits', 'progressed', 'progression', 'node', 'Lilith', 'domicile', 'exaltation', 'detriment', 'dignity',
  'cardinal', 'mutable', 'modality', 'natal', 'Placidus', 'ruler', 'gibbous', 'balsamic', 'hemisphere',
  'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'planet', 'planets', 'element',
]

const base = { gender: 'female' as const, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const inputs: Record<string, ChartInput> = {
  po: { ...base, gender: 'male', date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75 },
  london: { ...base, date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.1278, latitude: 51.5074 },
  tokyo: { ...base, date: { year: 2000, month: 2, day: 29 }, time: { hour: 5, minute: 45 }, timeZone: 'Asia/Tokyo', longitude: 139.69, latitude: 35.68 },
  newYork: { ...base, date: { year: 1969, month: 7, day: 20 }, time: { hour: 16, minute: 17 }, timeZone: 'America/New_York', longitude: -74.006, latitude: 40.7128 },
  noPlace: { ...base, date: { year: 1982, month: 8, day: 21 }, time: { hour: 11, minute: 0 }, timeZone: 'Europe/Paris' },
  noTime: { ...base, date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok' },
}
const today = new Date(Date.UTC(2026, 11, 15))
const readings = Object.fromEntries(
  Object.entries(inputs).map(([k, v]) => {
    const b = computeChart(v)
    return [k, westernReading(westernChart(b.utcMillis, { timeKnown: !!v.time, latitude: v.latitude, longitude: v.longitude }), today)]
  }),
)

describe('Western reading in plain English', () => {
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
    expect(readings.po.plainHeadline).toContain('Aries')
    expect(readings.london.plainHeadline).toContain('Scorpio')
    expect(readings.tokyo.plainHeadline).toContain('Pisces')
    const love = (k: string) => readings[k].sections.find((s) => s.id === 'love')!.plain!.join(' ')
    expect(love('po')).not.toEqual(love('london'))
  })
  it('says when there is no birth time', () => {
    const core = readings.noTime.sections.find((s) => s.id === 'core')!.plain!.join(' ')
    expect(core).toContain('birth time')
  })
})
