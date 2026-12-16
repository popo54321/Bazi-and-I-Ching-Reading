import { describe, expect, it } from 'vitest'
import { almanacFor, enActivity } from '../../core/almanac/almanac.ts'
import { PURPOSES } from '../../calendar/purposes.ts'
import { findGoodDays } from './rateDay.ts'
import { analyseChart } from './analysis.ts'
import type { SimplePillar } from './pillars.ts'

const po: SimplePillar[] = [
  { key: 'year', stem: '甲', branch: '戌' },
  { key: 'month', stem: '戊', branch: '辰' },
  { key: 'day', stem: '辛', branch: '未' },
  { key: 'hour', stem: '癸', branch: '巳' },
]

describe('almanac', () => {
  it('reads a day from lunar-typescript', () => {
    const a = almanacFor(2027, 1, 5)
    expect(a.officer).toBe('危')
    expect(a.god).toBe('司命')
    expect(a.yellowPath).toBe(true)
    expect(a.mansion).toBe('翼')
    expect(a.clashBranch).toBe('寅')
    expect(a.hours).toHaveLength(12)
  })
  it('has English for every activity in a year', () => {
    const missing = new Set<string>()
    for (let m = 1; m <= 12; m++)
      for (let d = 1; d <= 28; d++) {
        const a = almanacFor(2027, m, d)
        for (const x of [...a.yi, ...a.ji, ...a.hours.flatMap((h) => [...h.yi, ...h.ji])]) if (enActivity(x) === x) missing.add(x)
      }
    expect([...missing]).toEqual([])
  })
})

describe('good day finder', () => {
  const strength = analyseChart(po).strength
  const contract = PURPOSES.find((p) => p.id === 'contract')!
  const days = findGoodDays({ purpose: contract, from: { year: 2027, month: 1, day: 1 }, days: 60, chart: { pillars: po, strength } })

  it('never recommends a day that clashes the day branch or that the almanac rules out', () => {
    for (const d of days.filter((x) => x.grade !== 'Avoid')) {
      expect(d.branch).not.toBe('丑') // 丑 clashes 未
      expect(contract.terms.some((t) => d.almanac.ji.includes(t))).toBe(false)
      expect(d.almanac.yi).not.toContain('诸事不宜')
    }
  })

  it('ranks almanac-suitable Yellow Path days that suit the chart first', () => {
    const best = [...days].sort((a, b) => b.score - a.score)[0]
    expect(best.grade).toBe('Excellent')
    expect(contract.terms.some((t) => best.almanac.yi.includes(t))).toBe(true)
    expect(best.personal).toBe('favourable')
  })

  it('suggests daytime hours that do not clash the chart', () => {
    for (const d of days) for (const h of d.hours) {
      expect(['辰', '巳', '午', '未', '申', '酉', '戌']).toContain(h.hour.branch)
      expect(h.hour.branch).not.toBe('丑')
    }
  })
})
