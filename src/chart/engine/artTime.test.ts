import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from './chart.ts'
import { artTimeOf, chartForArt, DEFAULT_ART_TIME } from './artTime.ts'
import { sajuChart } from '../../arts/saju/chart.ts'
import { ziweiChart } from '../../arts/ziwei/chart.ts'
import { thaiChart } from '../../arts/thai/thai.ts'
import { gdPerson } from '../../calendar/gooddays/person.ts'
import { formToInput } from '../formState.ts'
import { normaliseForm } from '../../people/people.ts'

// Friday 23 August 1996, 03:10 in Bangkok. Sun time there is about 17 minutes behind the clock,
// so Bazi with sun time has the 丑 hour (01:00 to 03:00) while clock time has 寅.
const base: ChartInput = {
  date: { year: 1996, month: 8, day: 23 },
  time: { hour: 3, minute: 10 },
  timeZone: 'Asia/Bangkok',
  longitude: 100.5,
  latitude: 13.75,
  gender: 'male',
  useTrueSolarTime: true,
  ziHourRule: 'next-day',
}
const hour = (c: { pillars: { key: string; stem: string; branch: string }[] }) => c.pillars.find((p) => p.key === 'hour')!.branch
const day = (c: { pillars: { key: string; stem: string; branch: string }[] }) => {
  const p = c.pillars.find((x) => x.key === 'day')!
  return p.stem + p.branch
}

describe('Each art’s own way of counting the birth time', () => {
  it('leaves every art as before when nothing is chosen', () => {
    const c = computeChart(base)
    expect(artTimeOf(c.input)).toEqual(DEFAULT_ART_TIME)
    expect(chartForArt(c, 'saju')).toBe(c)
    expect(chartForArt(c, 'ziwei')).toBe(c)
    expect(thaiChart(c).dayStart).toEqual({ rule: 'six', minute: 360 })
  })

  it('lets Korean Saju use clock time while Bazi uses sun time', () => {
    const c = computeChart({ ...base, artTime: { sajuSolar: 'off' } })
    expect(hour(c)).toBe('丑')
    expect(hour(sajuChart(c))).toBe('寅')
    expect(sajuChart(c).base.input.useTrueSolarTime).toBe(false)
    // Asking twice gives the same worked-out chart.
    expect(chartForArt(c, 'saju')).toBe(chartForArt(c, 'saju'))
    // Zi Wei still follows Bazi.
    expect(chartForArt(c, 'ziwei')).toBe(c)
  })

  it('lets Zi Wei keep a late-night birth on the same lunar day', () => {
    const late = { ...base, time: { hour: 23, minute: 30 }, useTrueSolarTime: false }
    const next = ziweiChart(computeChart(late))!
    const same = ziweiChart(computeChart({ ...late, artTime: { ziweiZi: 'same-day' } }))!
    expect(next.input.lunarDay).not.toBe(same.input.lunarDay)
    expect(next.input.hourBranch).toBe('子')
    expect(same.input.hourBranch).toBe('子')
  })

  it('moves the Korean day branch used by Good days and Compatibility', () => {
    const late = { ...base, time: { hour: 23, minute: 30 }, useTrueSolarTime: false }
    const p = gdPerson(computeChart({ ...late, artTime: { sajuZi: 'same-day' } }))
    expect(day(computeChart(late))).not.toBe(day(sajuChart(computeChart({ ...late, artTime: { sajuZi: 'same-day' } }))))
    expect(p.sajuDayBranch).not.toBe(p.dayBranch)
  })

  it('starts the Thai birth day at 06:00, sunrise or midnight', () => {
    const six = thaiChart(computeChart(base))
    expect(six.weekday.planet).toBe(5) // Thursday: before 06:00 counts as the day before
    expect(six.weekday.previousDay).toBe(true)
    const sunrise = thaiChart(computeChart({ ...base, artTime: { thaiDayStart: 'sunrise' } }))
    // Bangkok sunrise in late August is a little before 06:00.
    expect(sunrise.dayStart.minute).toBeGreaterThan(5 * 60 + 45)
    expect(sunrise.dayStart.minute).toBeLessThan(6 * 60 + 15)
    expect(sunrise.weekday.planet).toBe(5)
    const midnight = thaiChart(computeChart({ ...base, artTime: { thaiDayStart: 'midnight' } }))
    expect(midnight.weekday.planet).toBe(6) // Friday, the calendar date
  })

  it('falls back to 06:00 for sunrise when the birth place is not known', () => {
    const c = thaiChart(computeChart({ ...base, latitude: undefined, longitude: undefined, artTime: { thaiDayStart: 'sunrise' } }))
    expect(c.dayStart.minute).toBe(360)
    expect(c.dayStart.note).toContain('06:00')
  })

  it('keeps the choices with the saved person, and older people load with the defaults', () => {
    const f = normaliseForm({ date: '1996-08-23', time: '03:10', artTime: { thaiDayStart: 'midnight' } })
    expect(formToInput(f).artTime).toEqual({ thaiDayStart: 'midnight' })
    const old = normaliseForm({ date: '1996-08-23', time: '03:10' })
    expect(artTimeOf(formToInput(old))).toEqual(DEFAULT_ART_TIME)
  })
})
