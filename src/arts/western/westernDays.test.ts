import { describe, expect, it } from 'vitest'
import { eventsBetween, planetaryHours, retroPeriods, westernMonth } from './westernDays.ts'

describe('Western calendar', () => {
  it('lists a month of days with moon phases and sign changes', () => {
    const t = Date.now()
    const m = westernMonth(2026, 12)
    expect(m).toHaveLength(31)
    const phases = m.flatMap((d) => d.events.filter((e) => e.kind === 'phase'))
    expect(phases.length).toBeGreaterThanOrEqual(3)
    expect(m.flatMap((d) => d.events).some((e) => e.kind === 'ingress' && e.body === 'Sun' && e.to === 'Capricorn')).toBe(true)
    expect(Date.now() - t).toBeLessThan(3000)
  })
  it('finds Mercury retrograde about three times a year', () => {
    const merc = retroPeriods(2026).filter((r) => r.body === 'Mercury')
    expect(merc.length).toBeGreaterThanOrEqual(3)
    expect(merc.length).toBeLessThanOrEqual(4)
  })
  it('finds eclipses', () => {
    const ev = eventsBetween(new Date(Date.UTC(2026, 0, 1)), new Date(Date.UTC(2027, 0, 1)), false)
    expect(ev.filter((e) => e.kind === 'eclipse').length).toBeGreaterThanOrEqual(4)
  })
  it('works out planetary hours from sunrise', () => {
    const h = planetaryHours(new Date(2026, 11, 13), 13.75, 100.5)!
    expect(h).toHaveLength(24)
    expect(h[0].ruler).toBe(new Date(2026, 11, 13).getDay() === 0 ? 'Sun' : h[0].ruler)
    expect(h[1].ruler).toBe(h[0].ruler === 'Sun' ? 'Venus' : h[1].ruler)
  })
})
