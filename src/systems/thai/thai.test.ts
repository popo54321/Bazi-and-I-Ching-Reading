import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart'
import { rasiSvg, thaiChart } from './thai'
import { thaiReading, thaiText } from './reading'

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

describe('Thai chart', () => {
  const c = thaiChart(po, today)
  it('matches the traditional calculation for a Friday birth in Bangkok', () => {
    expect(c.weekday.planet).toBe(6)
    expect(c.lagna?.sign).toBe(1) // Taurus
    expect(c.planets.find((p) => p.key === 'sun')!.sign).toBe(0)
    expect(c.planets.find((p) => p.key === 'saturn')!.dignities).toContain('kaset')
    expect(c.lunar.label).toBe('ขึ้น 5 ค่ำ เดือน 5')
    expect(c.animal).toBe('จอ')
    expect(rasiSvg(c)).toMatch(/^<svg/)
    expect(c.houses![0].sign).toBe(1)
  })
  it('works out life periods', () => {
    expect(c.maha.lord.planet).toBe(2)
    expect(c.mahaRound).toHaveLength(8)
    expect(c.mahaRound[0].lord).toBe(6)
    expect(c.mahaRound[2].start).toEqual({ year: 2021, month: 4, day: 15 })
  })
  it('writes a full reading', () => {
    const r = thaiReading(c)
    expect(r.sections.map((s) => s.id)).toEqual(expect.arrayContaining(['core', 'lord', 'planets', 'houses', 'taksa', 'periods', 'advice']))
    expect(thaiText(c)).toContain('ลัคนา')
  })
  it('handles an unknown birth time', () => {
    const u = computeChart({ date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok', gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' })
    const c2 = thaiChart(u, today)
    expect(c2.lagna).toBeUndefined()
    expect(thaiReading(c2).sections.length).toBeGreaterThan(4)
  })
})
