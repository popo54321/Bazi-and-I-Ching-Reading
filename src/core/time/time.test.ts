import { describe, expect, it } from 'vitest'
import { BANGKOK, HOUR_MS, WAKING, addDays, dateAtOffset, daysInMonth, hhmm, isoOf, nowIn, pad2 } from '.'

describe('pad2 and isoOf', () => {
  it('pads to two digits and writes ISO dates', () => {
    expect(pad2(5)).toBe('05')
    expect(pad2(12)).toBe('12')
    expect(isoOf({ year: 2026, month: 3, day: 9 })).toBe('2026-03-09')
  })
})

describe('daysInMonth', () => {
  it('knows month lengths and leap years', () => {
    expect(daysInMonth(2026, 1)).toBe(31)
    expect(daysInMonth(2026, 4)).toBe(30)
    expect(daysInMonth(2026, 2)).toBe(28)
    expect(daysInMonth(2024, 2)).toBe(29)
    expect(daysInMonth(1900, 2)).toBe(28)
    expect(daysInMonth(2000, 2)).toBe(29)
  })
  it('keeps years below 100 as they are', () => {
    expect(daysInMonth(4, 2)).toBe(29)
    expect(daysInMonth(0, 2)).toBe(29)
  })
})

describe('addDays', () => {
  it('crosses months and years both ways', () => {
    expect(addDays({ year: 2026, month: 12, day: 31 }, 1)).toEqual({ year: 2027, month: 1, day: 1 })
    expect(addDays({ year: 2024, month: 3, day: 1 }, -1)).toEqual({ year: 2024, month: 2, day: 29 })
    expect(addDays({ year: 2026, month: 12, day: 15 }, 0)).toEqual({ year: 2026, month: 12, day: 15 })
    expect(addDays({ year: 2026, month: 1, day: 1 }, 365)).toEqual({ year: 2027, month: 1, day: 1 })
  })
})

describe('dateAtOffset', () => {
  it('moves a moment to a fixed offset, read with getUTC…', () => {
    const ms = Date.UTC(2026, 11, 15, 20, 30) // 20:30 UTC
    const bkk = dateAtOffset(ms, 7)
    expect([bkk.getUTCDate(), bkk.getUTCHours(), bkk.getUTCMinutes()]).toEqual([16, 3, 30])
    expect(dateAtOffset(ms, 9).getTime()).toBe(ms + 9 * HOUR_MS)
  })
})

describe('hhmm', () => {
  it('writes minutes after midnight as HH:MM', () => {
    expect(hhmm(0)).toBe('00:00')
    expect(hhmm(6 * 60 + 5)).toBe('06:05')
    expect(hhmm(23 * 60 + 59)).toBe('23:59')
  })
})

describe('nowIn', () => {
  it('gives the date, weekday and minute at a time zone', () => {
    const at = new Date(Date.UTC(2026, 11, 15, 15, 20))
    expect(nowIn('Asia/Bangkok', at)).toEqual({ date: { year: 2026, month: 12, day: 15 }, iso: '2026-12-15', weekday: 2, minute: 22 * 60 + 20 })
    expect(nowIn('Asia/Bangkok', new Date(Date.UTC(2026, 11, 15, 20, 0))).iso).toBe('2026-12-16')
  })
})

describe('places and hours', () => {
  it('keeps Bangkok and the waking hours as the pages have always used them', () => {
    expect(BANGKOK).toEqual({ name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' })
    expect(WAKING).toEqual({ from: 420, to: 1260 })
  })
})
