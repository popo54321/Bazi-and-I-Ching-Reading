import { describe, expect, it } from 'vitest'
import { HEXAGRAMS } from '../plum/data.ts'
import { castYao, judge, najia, palaceOf, throwValue, tossCoins, voidOf } from './liuyao.ts'

const at = { year: 2026, month: 12, day: 15, hour: 10, minute: 0 }
const hex = (name: string) => HEXAGRAMS.find((h) => h.fullZh === name)!

describe('六爻', () => {
  it('turns coins into lines: heads count 3, tails 2', () => {
    expect([0, 1, 2, 3].map((h) => throwValue(h as 0 | 1 | 2 | 3))).toEqual([6, 7, 8, 9])
    const t = tossCoins(() => 0.1)
    expect(t).toEqual([3, 3, 3, 3, 3, 3])
  })

  it('places every hexagram in one of the eight palaces with the right world line', () => {
    const seen = new Set(HEXAGRAMS.map((h) => palaceOf(h).palace.zh + palaceOf(h).stage))
    expect(seen.size).toBe(64)
    expect(palaceOf(hex('乾為天'))).toMatchObject({ stage: '本宮', world: 6, response: 3 })
    expect(palaceOf(hex('天風姤'))).toMatchObject({ stage: '一世', world: 1, response: 4 })
    expect(palaceOf(hex('地火明夷'))).toMatchObject({ stage: '游魂', world: 4, response: 1 })
    expect(palaceOf(hex('地火明夷')).palace.zh).toBe('坎')
    expect(palaceOf(hex('火天大有'))).toMatchObject({ stage: '歸魂', world: 3, response: 6 })
    expect(palaceOf(hex('火天大有')).palace.zh).toBe('乾')
    expect(palaceOf(hex('水澤節')).palace.zh).toBe('坎')
  })

  it('gives each line its stem and branch (納甲)', () => {
    expect(najia(hex('乾為天')).map((x) => x.stem + x.branch)).toEqual(['甲子', '甲寅', '甲辰', '壬午', '壬申', '壬戌'])
    expect(najia(hex('地火明夷')).map((x) => x.stem + x.branch)).toEqual(['己卯', '己丑', '己亥', '癸丑', '癸亥', '癸酉'])
  })

  it('finds the void branches of the ten-day week', () => {
    expect(voidOf('甲', '子')).toEqual(['戌', '亥'])
    expect(voidOf('甲', '戌')).toEqual(['申', '酉'])
    expect(voidOf('癸', '亥')).toEqual(['子', '丑'])
  })

  it('builds a full chart with relatives, spirits and the changed hexagram', () => {
    // 地火明夷 with line 4 moving (old yin): bottom 離 (7, 8, 7), top 坤 (6, 8, 8).
    const c = castYao([7, 8, 7, 6, 8, 8], at)
    expect(c.main.fullZh).toBe('地火明夷')
    expect(c.lines.map((l) => l.relative)).toEqual(['子孫', '官鬼', '兄弟', '官鬼', '兄弟', '父母'])
    expect(c.lines[3]).toMatchObject({ world: true, moving: true })
    expect(c.changed?.fullZh).toBe('雷火豐')
    expect(c.lines[3].changed?.branch).toBe('午')
    expect(c.lines.filter((l) => l.moving)).toHaveLength(1)
    // 15 December 2026 is a 癸 day: line 1 carries the Black Tortoise.
    expect(c.day.stem).toBe('癸')
    expect(c.lines[0].spirit).toBe('玄武')
  })

  it('judges the question by its key line and reads a hidden one when it is missing', () => {
    const c = castYao([7, 8, 7, 6, 8, 8], at)
    const j = judge(c, 'money')
    expect(j.use?.hidden).toBe(true)
    expect(j.use?.line.relative).toBe('妻財')
    expect(j.points.length).toBeGreaterThan(1)
    expect(['good', 'mixed', 'poor']).toContain(j.tone)
    const g = judge(c, 'general')
    expect(g.use?.line.world).toBe(true)
  })
})

describe('六爻 page text', () => {
  it('writes the cast as plain text, top line first', async () => {
    const { yaoText } = await import('./text.ts')
    const c = castYao([7, 8, 7, 6, 8, 8], at)
    const t = yaoText(c, judge(c, 'career'), 'New job?')
    expect(t).toContain('六爻 cast: New job?')
    expect(t).toContain('地火明夷 (坎 palace, 游魂) → 雷火豐')
    const lines = t.split('\n')
    expect(lines.findIndex((l) => l.startsWith('6 '))).toBeLessThan(lines.findIndex((l) => l.startsWith('1 ')))
    expect(t).toMatch(/4 \S+ 官鬼 癸丑 Earth ⚋ × 世 空 → 妻財 庚午/)
  })
})
