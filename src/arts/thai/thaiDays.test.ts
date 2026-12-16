import { describe, expect, it } from 'vitest'
import { dayPlanetOf, taksaFeel, thaiMonth, thaiTime, yamAttakan } from './thaiDays.ts'

describe('Thai calendar days', () => {
  it('lists a month with lunar dates and day rules', () => {
    const m = thaiMonth(2026, 11)
    expect(m).toHaveLength(30)
    expect(m[23].lunar.label).toBe('ขึ้น 15 ค่ำ เดือน 12')
    expect(m.filter((d) => d.lunar.holyDay).map((d) => d.date.day)).toEqual([3, 9, 17, 24])
  })
  it('marks the year weekdays', () => {
    const d = thaiMonth(2026, 12)[13]
    expect(d.rules.kala).toEqual(['thongchai', 'lokawinat'])
  })
  it('works out the eight watches from the day planet', () => {
    const y = yamAttakan({ year: 2026, month: 12, day: 13 }) // Sunday
    expect(dayPlanetOf({ year: 2026, month: 12, day: 13 })).toBe(1)
    expect(y.slice(0, 8).map((x) => x.planet)).toEqual([1, 6, 4, 2, 7, 5, 3, 1])
    expect(y.slice(8).map((x) => x.planet)).toEqual([1, 5, 2, 6, 3, 7, 4, 1])
    expect(y[8].from).toBe('18:00')
  })
  it('reads a weekday through ทักษา', () => {
    expect(taksaFeel(6, 3)).toEqual({ place: 'ศรี', feel: 'good' })
    expect(taksaFeel(6, 8).feel).toBe('bad')
    expect(thaiTime(0)).toBe('00:18')
  })
})
