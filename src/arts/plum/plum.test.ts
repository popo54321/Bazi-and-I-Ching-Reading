import { describe, expect, it } from 'vitest'
import { DIRECTIONS, SIGN_GROUPS, splitWords } from './signs.ts'
import { HEXAGRAMS } from './data.ts'
import { castNumbers, readPlumBlossom } from './cast.ts'
import { plumReading, plumText } from './reading.ts'
import { HEX_TEXT } from './texts.ts'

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

describe('more casting methods', () => {
  const at = { year: 2026, month: 12, day: 15, hour: 10, minute: 0 } // 巳 hour = 6

  it('casts from a count and the hour (物數占)', () => {
    const s = castNumbers({ method: 'count', n: 11, addHour: at })
    expect(s.lunar?.hourBranch).toBe('巳')
    expect([s.upperNum, s.lowerNum, s.movingNum]).toEqual([3, 1, 5])
  })

  it('casts from a sign and a direction, by the Later Heaven compass', () => {
    // A horse (乾 1) coming from the south (離 3), at 巳 hour (6): 1 + 3 + 6 = 10, moving line 4.
    const s = castNumbers({ method: 'sign', sign: 'animal:0', direction: 's', addHour: at })
    expect([s.upperNum, s.lowerNum, s.movingNum]).toEqual([1, 3, 4])
    expect(readPlumBlossom({ method: 'sign', sign: 'animal:0', direction: 's', addHour: at }).main.zh).toBe('同人')
    for (const g of SIGN_GROUPS) for (const x of g.signs) expect(x.trigram).toBeGreaterThanOrEqual(1)
    expect(new Set(DIRECTIONS.map((d) => d.trigram)).size).toBe(8)
  })

  it('casts from a word or name, fewer words on top', () => {
    expect(splitWords('the quick brown')).toMatchObject({ upper: 'the', lower: 'quick brown', upperCount: 3, lowerCount: 10 })
    expect(splitWords('plum')).toMatchObject({ upper: 'pl', lower: 'um' })
    expect(splitWords('มะลิ')?.upperCount).toBe(1)
    expect(splitWords('a')).toBeNull()
    const s = castNumbers({ method: 'word', text: 'the quick brown' })
    expect([s.upperNum, s.lowerNum, s.movingNum]).toEqual([3, 2, 1])
  })
})
