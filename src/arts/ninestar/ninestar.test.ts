import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { board, dayInfo, dayStar, monthPeriod, monthStar, nineStarChart, nineStarMonth, solarYearMonth, yearPeriod, yearStar } from './ninestar.ts'
import { nineStarReading, nineStarText } from './reading.ts'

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

describe('Nine Star Ki stars', () => {
  it('gives the year star by the solar year', () => {
    expect([1994, 2024, 2025, 2026, 2027].map(yearStar)).toEqual([6, 3, 2, 1, 9])
    expect(solarYearMonth(Date.UTC(2026, 0, 20)).year).toBe(2025)
    expect(solarYearMonth(Date.UTC(2026, 1, 10))).toMatchObject({ year: 2026, month: 1, monthBranch: '寅' })
  })
  it('gives the month star', () => {
    expect(monthStar(6, 3)).toBe(3) // 辰 month of a 六白 year
    expect(monthStar(1, 1)).toBe(8)
    expect(monthStar(2, 1)).toBe(2)
    expect(monthStar(3, 1)).toBe(5)
  })
  it('flies the stars in Lo Shu order', () => {
    expect(board(5)).toEqual({ C: 5, NW: 6, W: 7, NE: 8, S: 9, N: 1, SW: 2, E: 3, SE: 4 })
  })
  it('gives the day star, switching at the 甲子 day nearest the solstice', () => {
    expect(dayStar({ year: 2026, month: 12, day: 16 })).toBe(1)
    expect(dayStar({ year: 2026, month: 12, day: 17 })).toBe(2)
    expect(dayStar({ year: 2026, month: 12, day: 14 })).toBe(2)
  })
})

describe('Japanese calendar days, December 2026', () => {
  const days = nineStarMonth(2026, 12)
  const with_ = (m: string) => days.filter((d) => d.marks.includes(m)).map((d) => d.date.day)
  it('matches the published 六曜', () => {
    const r = Object.fromEntries(days.map((d) => [d.date.day, d.rokuyo]))
    expect([r[1], r[2], r[3], r[4], r[5], r[6], r[15], r[16], r[21], r[26], r[31]]).toEqual(['友引', '先負', '仏滅', '大安', '赤口', '先勝', '大安', '赤口', '大安', '仏滅', '先負'])
  })
  it('matches the published lucky and unlucky days', () => {
    expect(with_('天赦日')).toEqual([16])
    expect(with_('一粒万倍日')).toEqual([1, 2, 15, 16, 27, 28])
    expect(with_('不成就日')).toEqual([6, 13, 21, 29])
    expect(with_('寅の日')).toEqual([6, 18, 30])
    expect(with_('巳の日')).toEqual([9])
    expect(with_('己巳の日')).toEqual([21])
    expect(with_('三隣亡')).toEqual([3, 18, 30])
    expect(dayInfo({ year: 2026, month: 12, day: 16 }).ganzhi).toBe('甲子')
  })
})

describe('Nine Star Ki profile', () => {
  const c = nineStarChart(po)
  it('works out Po\'s stars', () => {
    expect(c).toMatchObject({ honmei: 6, getsumei: 3, keisha: 'NE', solarYear: 1994 })
  })
  it('finds lucky and unlucky directions', () => {
    const y = yearPeriod(c, 2026)
    expect(y.center).toBe(1)
    expect(y.mine).toBe('N') // 六白 sits in the north in a 一白 year
    const bad = y.dirs.find((d) => d.palace === 'S')!.reasons.join()
    expect(bad).toContain('五黄殺') // 2026: Five Yellow in the south
    expect(y.dirs.find((d) => d.palace === 'N')!.reasons.join()).toMatch(/暗剣殺.*本命殺.*歳破/)
    const m = monthPeriod(c, 2026, 11)
    expect(m.branch).toBe('子')
  })
  it('writes a full reading and copy text', () => {
    const r = nineStarReading(c, today)
    expect(r.sections.map((s) => s.id)).toEqual(['core', 'character', 'life', 'compat', 'year', 'nextyear', 'months', 'advice'])
    expect(r.sections.find((s) => s.id === 'months')!.bullets).toHaveLength(12)
    expect(nineStarText(c, 'Po', today)).toContain('六白金星')
  })
})
