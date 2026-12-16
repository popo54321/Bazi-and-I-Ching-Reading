// The nine-year round, checked by hand for Po (born 15 April 1994, star 6, 六白金星).
// In 2026 the year star is 1, so the board has 1 in the centre, 2 in the north-west, 3 west,
// 4 north-east, 5 south and 6 north: Po's star rests in the north, which opens a round.
// Each year the year star drops by one, and Po's 6 moves on through the flight order:
// 2027 south-west, 2028 east, 2029 south-east, 2030 centre, 2031 north-west, 2032 west,
// 2033 north-east, 2034 south, and back to the north in 2035.
import { describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import { nextCycleYear, nineStarChart, nineYearCycle } from './ninestar.ts'
import { NineYearStrip } from './NineStarView.tsx'

let lang: 'en' | 'th' = 'en'
vi.mock('../../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../../i18n/lang.ts')>()
  return { ...real, useLang: () => [lang, real.setLang] as const }
})

const po = nineStarChart(
  computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }),
)

describe('nine-year round', () => {
  it('opens with the resting year in the north and follows the flight order', () => {
    const c = nineYearCycle(po, 2026)
    expect(c.map((y) => y.solarYear)).toEqual([2026, 2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034])
    expect(c.map((y) => y.palace)).toEqual(['N', 'SW', 'E', 'SE', 'C', 'NW', 'W', 'NE', 'S'])
    expect(c.map((y) => y.kind)).toEqual(['rest', 'rest', 'good', 'good', 'care', 'good', 'good', 'care', 'care'])
    expect(c.filter((y) => y.now).map((y) => y.solarYear)).toEqual([2026])
  })
  it('finds the same round from any year in it', () => {
    expect(nineYearCycle(po, 2031)[0].solarYear).toBe(2026)
    expect(nineYearCycle(po, 2025)[0].solarYear).toBe(2017)
    expect(nineYearCycle(po, 2031).find((y) => y.now)?.palace).toBe('NW')
  })
  it('finds the next good and resting years', () => {
    expect(nextCycleYear(po, 2026, 'good')).toBe(2028)
    expect(nextCycleYear(po, 2026, 'rest')).toBe(2027)
    expect(nextCycleYear(po, 2028, 'rest')).toBe(2035)
  })
  it('shows a strip of nine years in plain words, terms in grey', () => {
    lang = 'en'
    const en = renderToString(<NineYearStrip chart={po} solarYear={2026} />)
    expect(en.match(/class="ns-year /g)).toHaveLength(9)
    expect(en).toContain('class="ns-year rest now"')
    expect(en).toContain('This year (2026) is a quiet, low-energy time.')
    expect(en).toContain('Your next good year after this one is 2028.')
    expect(en).toContain('<span class="ns-term">year 1 of 9<!-- --> · <!-- -->坎宮<!-- --> <!-- -->停滞運')
    lang = 'th'
    const th = renderToString(<NineYearStrip chart={po} solarYear={2026} />)
    expect(th).toContain('ปีนี้ (2026) เป็นช่วงเงียบและแรงน้อย')
    expect(th).toContain('ปีดีถัดไปคือปี 2028')
    expect(th.replace(/<[^>]*>/g, ' ')).not.toMatch(/[A-Za-z]{3,}/)
  })
})
