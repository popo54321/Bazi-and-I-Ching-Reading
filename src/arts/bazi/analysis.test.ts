import { describe, expect, it } from 'vitest'
import { Solar } from 'lunar-typescript'
import { analyseChart } from './analysis.ts'
import { kongWang } from './stars.ts'
import { mingGua } from './mingGua.ts'
import { palaces } from './palaces.ts'
import type { SimplePillar } from './pillars.ts'
import { splitGanZhi } from '../../core/ganzhi/index.ts'
import { flowYears, yearGanZhi } from './flow.ts'

// Reference chart: 15 April 1994, 09:31, Bangkok, male. 甲戌 戊辰 辛未 癸巳.
// The Ten Gods percentages, strength and useful elements below match bazi.fengshuix.com.
const po: SimplePillar[] = [
  { key: 'year', stem: '甲', branch: '戌' },
  { key: 'month', stem: '戊', branch: '辰' },
  { key: 'day', stem: '辛', branch: '未' },
  { key: 'hour', stem: '癸', branch: '巳' },
]

describe('chart analysis', () => {
  const a = analyseChart(po, { gender: 'male', birthYear: 1994 })

  it('scores Ten Gods like the reference site', () => {
    const pct = Object.fromEntries(a.tenGods.map((g) => [g.key, g.percent]))
    expect(a.totalPoints).toBe(90)
    expect(pct).toMatchObject({ 正印: 32.22, 比肩: 14.44, 食神: 13.33, 正财: 11.11, 偏财: 7.78, 正官: 6.67, 偏印: 6.67, 七杀: 4.44, 劫财: 3.33, 伤官: 0 })
  })

  it('calls the Day Master strong with Wood and Water useful', () => {
    expect(a.strength.label).toBe('Strong')
    expect(a.strength.favourable).toEqual(['Wood', 'Water'])
    expect(a.strength.unfavourable).toEqual(['Earth', 'Metal', 'Fire'])
  })

  it('finds the Direct Resource pattern, clashes and stars', () => {
    expect(a.pattern.zh).toBe('正印格')
    expect(a.interactions.map((i) => i.zh)).toEqual(expect.arrayContaining(['六沖', '六破', '刑', '天干合']))
    const stars = a.stars.map((s) => `${s.zh}:${s.pillar}`)
    expect(stars).toEqual(expect.arrayContaining(['天乙貴人:day', '文昌:hour', '羊刃:year', '寡宿:day']))
    expect(a.kongWang.hits).toEqual([{ pillar: 'year', branch: '戌', by: 'day' }])
  })

  it('gives Ming Gua 6 Qian for a man born in 1994', () => {
    expect(a.mingGua).toMatchObject({ number: 6, group: 'West', direction: 'North-west' })
    expect(mingGua(2000, 'male').number).toBe(9)
    expect(mingGua(2000, 'female').number).toBe(6)
    expect(mingGua(1994, 'female').number).toBe(9)
    // 5 becomes 2 for men and 8 for women
    expect(mingGua(1987, 'male').number).toBe(4)
    expect(mingGua(1950, 'male').number).toBe(2)
    expect(mingGua(1945, 'female').number).toBe(8)
  })

  it('finds void branches by decade', () => {
    expect(kongWang('甲', '子')).toEqual(['戌', '亥'])
    expect(kongWang('辛', '未')).toEqual(['戌', '亥'])
    expect(kongWang('甲', '戌')).toEqual(['申', '酉'])
    expect(kongWang('癸', '亥')).toEqual(['子', '丑'])
  })

  it('palaces match lunar-typescript across many charts', () => {
    for (let y = 1950; y < 2030; y += 7)
      for (let mo = 1; mo <= 12; mo += 3)
        for (const h of [0, 5, 9, 13, 18, 22]) {
          const ec = Solar.fromYmdHms(y, mo, 17, h, 30, 0).getLunar().getEightChar()
          const gz = [ec.getYear(), ec.getMonth(), ec.getDay(), ec.getTime()]
          const p = (['year', 'month', 'day', 'hour'] as const).map((key, i) => ({ key, ...splitGanZhi(gz[i]) }))
          expect(palaces(p, () => '').map((x) => x.pillar)).toEqual([ec.getTaiYuan(), ec.getTaiXi(), ec.getMingGong(), ec.getShenGong()])
        }
  })

  it('rates yearly pillars against the chart', () => {
    expect(yearGanZhi(2026)).toEqual({ stem: '丙', branch: '午' })
    const ys = flowYears(2024, 2028, 1994, po, a.strength)
    expect(ys).toHaveLength(5)
    // 2024 甲辰 clashes the year branch 戌
    expect(ys[0].relations.some((r) => r.type === 'clash')).toBe(true)
  })
})
