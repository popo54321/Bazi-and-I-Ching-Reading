import { describe, expect, it } from 'vitest'
import { HEXAGRAMS } from './data'
import { castNumbers, readPlumBlossom } from './cast'
import { plumReading, plumText } from './reading'
import { HEX_TEXT } from './texts'

describe('Plum Blossom I Ching', () => {
  it('has all 64 hexagrams with texts, each line pattern once', () => {
    expect(HEXAGRAMS).toHaveLength(64)
    expect(new Set(HEXAGRAMS.map((h) => h.lines.join(''))).size).toBe(64)
    for (let i = 1; i <= 64; i++) expect(HEX_TEXT[i].ci.length).toBeGreaterThan(1)
    expect(HEXAGRAMS[48].fullZh).toBe('澤火革')
    expect(HEXAGRAMS[0].fullZh).toBe('乾為天')
  })
  it('reproduces Shao Yong\'s plum-watching example (觀梅占)', () => {
    // 辰 year (5) + 12th month + 17th day = 34; plus 申 hour (9) = 43.
    const r = readPlumBlossom({ method: 'three-numbers', a: 34, b: 43, c: 43 })
    expect(r.main.fullZh).toBe('澤火革')
    expect(r.movingLine).toBe(1)
    expect(r.mutual.fullZh).toBe('天風姤')
    expect(r.changed.fullZh).toBe('澤山咸')
    expect(r.body.zh).toBe('兌')
    expect(r.useRelation).toBe('other-controls-body') // fire controls metal: a girl hurt, as the story says
    expect(r.changedRelation).toBe('other-generates-body')
  })
  it('casts by the time of asking', () => {
    const s = castNumbers({ method: 'time', year: 2026, month: 12, day: 15, hour: 10, minute: 0 })
    // 午 year (7) + 11th lunar month + 7th day = 25; 巳 hour (6) gives 31.
    expect([s.upperNum, s.lowerNum, s.movingNum]).toEqual([1, 7, 1])
  })
  it('writes a full reading', () => {
    const r = readPlumBlossom({ method: 'time', year: 2026, month: 12, day: 15, hour: 10, minute: 0 })
    expect(r.season?.monthBranch).toBe('子')
    const rd = plumReading(r, 'career', 'New job?')
    expect(rd.sections.map((s) => s.id)).toEqual(['verdict', 'cast', 'main', 'body', 'mutual', 'changed', 'season', 'timing'])
    expect(plumText(r, 'career', 'New job?')).toContain('Question: New job?')
  })
})
