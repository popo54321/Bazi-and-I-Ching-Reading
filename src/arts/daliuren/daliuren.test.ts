import { describe, expect, it } from 'vitest'
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import { buildChart, castLiuren, heavenPlate, leaning, voidOf, type Method } from './daliuren.ts'

const chain = (c: ReturnType<typeof buildChart>) => c.transmissions.map((t) => t.branch).join('')

describe('大六壬', () => {
  it('turns the heaven plate so the general sits on the hour', () => {
    const p = heavenPlate('亥', '午')
    expect(p['午']).toBe('亥')
    expect(p['子']).toBe('巳')
  })

  it('draws the four lessons from the stem’s lodging and the day branch', () => {
    // 甲子 day, 子 general on 午 hour: heaven = earth + 6.
    const c = buildChart('甲', '子', '午', '子')
    expect(c.lessons.map((l) => `${l.lower}${l.upper}`)).toEqual(['甲申', '申寅', '子午', '午子'])
    expect(c.lessons.map((l) => l.rel)).toEqual(['上剋下', '下賊上', '下賊上', '上剋下'])
  })

  it('reads 甲子 hidden groan (伏吟) as 寅 巳 申', () => {
    const c = buildChart('甲', '子', '子', '子')
    expect(c.method).toBe('伏吟')
    expect(chain(c)).toBe('寅巳申')
  })

  it('reads 甲子 returning groan (返吟) with harm as 寅 申 寅', () => {
    const c = buildChart('甲', '子', '午', '子')
    expect(c.also).toContain('返吟')
    expect(c.method).toBe('涉害')
    expect(chain(c)).toBe('寅申寅')
  })

  it('takes the single harm when there is one (賊剋)', () => {
    // 丙寅 day, 亥 general on 子 hour: heaven = earth − 1.
    const c = buildChart('丙', '寅', '子', '亥')
    const zei = c.lessons.filter((l) => l.rel === '下賊上')
    const ke = c.lessons.filter((l) => l.rel === '上剋下')
    if (new Set((zei.length ? zei : ke).map((l) => l.upper)).size === 1) expect(c.method).toBe('賊剋')
    expect(c.transmissions[1].branch).toBe(c.plate[c.transmissions[0].branch])
  })

  it('builds a sound board for every day, hour and general', () => {
    const seen = new Set<Method>()
    for (let d = 0; d < 60; d++) {
      const stem = STEMS[d % 10] as Stem
      const day = BRANCHES[d % 12] as Branch
      for (const hour of BRANCHES) for (const gen of BRANCHES) {
        const c = buildChart(stem, day, hour, gen)
        seen.add(c.method)
        expect(new Set(Object.values(c.generals)).size).toBe(12)
        for (const t of c.transmissions) expect(BRANCHES).toContain(t.branch)
        expect(['good', 'mixed', 'poor']).toContain(leaning(c).tone)
      }
    }
    expect([...seen].sort()).toEqual(['伏吟', '八專', '別責', '昂星', '比用', '涉害', '賊剋', '返吟', '遙剋'].sort())
  })

  it('finds the void and the general of the month from a moment', () => {
    expect(voidOf('甲', '子')).toEqual(['戌', '亥'])
    // 15 December 2026 is after 小雪 and before 冬至: the 寅 general.
    const c = castLiuren({ year: 2026, month: 12, day: 15, hour: 10, minute: 0 })
    expect(c.general).toBe('寅')
    expect(c.hour).toBe('巳')
    expect(c.day).toEqual({ stem: '癸', branch: '亥' })
  })
})
