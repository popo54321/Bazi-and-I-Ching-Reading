import { describe, expect, it } from 'vitest'
import { ORACLE_BASE } from './oracleBase.ts'
import { ORACLES } from './oracles.ts'

describe('fortune registry', () => {
  it('lists the four arts once, in the tab order, with a page each', () => {
    expect(ORACLE_BASE.map((o) => o.id)).toEqual(['plum', 'liuyao', 'xiaoliuren', 'daliuren'])
    expect(ORACLES.map((o) => o.id)).toEqual(ORACLE_BASE.map((o) => o.id))
    for (const o of ORACLES) expect(typeof o.View).toBe('function')
  })

  it('names every art in English and Thai', () => {
    for (const o of ORACLE_BASE) {
      expect(o.name.en).toBeTruthy()
      expect(o.name.th).toBeTruthy()
    }
  })

  it('keeps the I Ching article with Plum Blossom', () => {
    expect(ORACLE_BASE.filter((o) => o.article).map((o) => [o.id, o.article?.en.id, o.article?.th.id])).toEqual([['plum', 'iching', 'iching']])
  })
})
