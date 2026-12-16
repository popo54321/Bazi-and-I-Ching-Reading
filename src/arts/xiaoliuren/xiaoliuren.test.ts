import { describe, expect, it } from 'vitest'
import { castByTime, countPalaces, PALACES } from './xiaoliuren.ts'

describe('小六壬', () => {
  it('counts month, day and hour from where each count stops', () => {
    // Month 1 starts at 大安; day 1 stays there; 子 hour (1) stays there.
    expect(countPalaces(1, 1, 1).steps).toEqual(['大安', '大安', '大安'])
    // Month 3 → 速喜; day 5 from 速喜 → 速喜 + 4 = 大安; 午 hour (7) from 大安 → 大安 + 6 = 大安.
    expect(countPalaces(3, 5, 7).steps).toEqual(['速喜', '大安', '大安'])
    // Month 7 → 大安 (7 wraps to 1); day 2 → 留連; 卯 hour (4) → 留連 + 3 = 小吉.
    expect(countPalaces(7, 2, 4).steps).toEqual(['大安', '留連', '小吉'])
    expect(countPalaces(12, 30, 12).palace.name).toBe(PALACES[(12 + 30 + 12 - 3) % 6].name)
  })

  it('reads the lunar date and hour of a moment', () => {
    // 15 December 2026, 10:00: lunar 十一月初七, 巳 hour (6).
    const r = castByTime({ year: 2026, month: 12, day: 15, hour: 10, minute: 0 })
    expect([r.month, r.day, r.hourBranch]).toEqual([11, 7, '巳'])
    expect(r.palace.name).toBe(countPalaces(11, 7, 6).palace.name)
  })

  it('has every palace with a verse and an answer for each kind of question', () => {
    expect(PALACES.map((p) => p.name)).toEqual(['大安', '留連', '速喜', '赤口', '小吉', '空亡'])
    for (const p of PALACES) expect(Object.values(p.answers).every((a) => a.length > 5)).toBe(true)
  })
})
