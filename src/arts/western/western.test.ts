import { describe, expect, it } from 'vitest'
import { westernChart } from './western.ts'
import { westernReading } from './reading.ts'
import { angles } from '../../astro/ephemeris.ts'

const po = westernChart(Date.UTC(1994, 3, 15, 2, 31), { timeKnown: true, latitude: 13.75, longitude: 100.5 })

describe('western chart', () => {
  it('places the Sun, Moon and rising sign', () => {
    const sun = po.planets[0]
    expect(sun.sign).toBe('Aries')
    expect(sun.degree).toBe(24)
    expect(po.planets[1].sign).toBe('Gemini')
    expect(po.asc!.sign).toBe('Gemini')
    expect(po.mc!.sign).toBe('Pisces')
  })
  it('gives the standard ascendant for Greenwich at J2000', () => {
    const a = angles(new Date(Date.UTC(2000, 0, 1, 12)), 51.4769, 0)
    expect(a.asc).toBeGreaterThan(23.5)
    expect(a.asc).toBeLessThan(25)
  })
  it('marks Jupiter retrograde and Mars at home in Aries', () => {
    expect(po.planets.find((p) => p.key === 'Jupiter')!.retrograde).toBe(true)
    expect(po.planets.find((p) => p.key === 'Mars')!.dignity).toBe('domicile')
  })
  it('finds house cusps that run in order', () => {
    const c = po.cusps!
    for (let i = 0; i < 12; i++) expect(((c[(i + 1) % 12] - c[i] + 360) % 360)).toBeLessThan(90)
  })
  it('writes a full reading', () => {
    const r = westernReading(po, new Date(2026, 11, 15))
    expect(r.headline).toContain('Sun in Aries')
    expect(r.headline).toContain('Gemini rising')
    for (const s of r.sections) for (const p of [...s.paragraphs, ...(s.bullets ?? [])]) expect(p.length).toBeGreaterThan(10)
  })
  it('works without a birth time', () => {
    const c = westernChart(Date.UTC(1994, 3, 15, 5), { timeKnown: false })
    expect(c.asc).toBeNull()
    expect(westernReading(c).sections.length).toBeGreaterThan(5)
  })
})
