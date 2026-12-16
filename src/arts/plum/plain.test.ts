import { describe, expect, it } from 'vitest'
import { readPlumBlossom } from './cast.ts'
import { plumReading } from './reading.ts'
import { TOPICS } from './texts.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { Reading } from '../../reading/types.ts'

// Art terms a newcomer would not know. Plain mode must not use any of them.
const BANNED = [
  'hexagram', 'hexagrams', 'trigram', 'trigrams', 'yin', 'yang', 'nuclear', 'King Wen', 'Shao Yong', 'Early Heaven',
  'Plum Blossom', 'moving line', 'body trigram', 'use trigram', 'judgement', 'Qian', 'Kun', 'lunar',
]

function styleProblems(r: Reading): string[] {
  const out: string[] = []
  for (const s of r.sections) {
    for (const p of s.plain ?? []) {
      const n = p.split(/(?<=[.!?])\s+/).length
      if (n > 3) out.push(`${s.id}: ${n} sentences in "${p}"`)
    }
    for (const t of [r.plainHeadline ?? '', s.plainTitle ?? '', ...(s.plain ?? [])]) {
      if (/\s[-–—]\s|[–—]/.test(t)) out.push(`${s.id}: dash in "${t}"`)
      if (/\b(he|she|him|her|his|hers)\b/i.test(t)) out.push(`${s.id}: gendered word in "${t}"`)
      if (/;/.test(t)) out.push(`${s.id}: semicolon in "${t}"`)
      if (/undefined|NaN|\$\{/.test(t)) out.push(`${s.id}: broken text "${t}"`)
    }
  }
  return out
}

const check = (r: Reading) => {
  expect(plainProblems(r, BANNED)).toEqual([])
  expect(styleProblems(r)).toEqual([])
  for (const s of r.sections) {
    expect(s.plainTitle, s.id).toBeTruthy()
    expect(s.plain?.length, s.id).toBeGreaterThan(0)
  }
}

describe('I Ching reading in plain English', () => {
  it("reads Shao Yong's plum example plainly: pressure now, a happy ending", () => {
    const r = plumReading(readPlumBlossom({ method: 'three-numbers', a: 34, b: 43, c: 43 }), 'love')
    check(r)
    expect(r.plainHeadline).toMatch(/pressure against you now, then a happy ending/)
  })

  it('reads a time cast with the season section', () => {
    const r = plumReading(readPlumBlossom({ method: 'time', year: 2026, month: 12, day: 15, hour: 10, minute: 0 }), 'career', 'New job?')
    expect(r.sections.map((s) => s.id)).toContain('season')
    check(r)
  })

  it('reads a number cast with the hour added, and a health question gently', () => {
    const r = plumReading(readPlumBlossom({ method: 'numbers', a: 5, b: 9, addHour: { year: 2027, month: 4, day: 2, hour: 16, minute: 5 } }), 'health')
    check(r)
    expect(r.sections[0].plain!.join(' ')).toMatch(/not medical advice/)
  })

  it('stays plain for every hexagram, every changing line and every topic', () => {
    const mains = new Set<number>()
    const lines = new Set<number>()
    for (let a = 1; a <= 8; a++)
      for (let b = 1; b <= 8; b++)
        for (let c = 1; c <= 6; c++) {
          const cast = readPlumBlossom({ method: 'three-numbers', a, b, c })
          mains.add(cast.main.num)
          lines.add(cast.movingLine)
          for (const t of TOPICS) {
            const r = plumReading(cast, t)
            expect(plainProblems(r, BANNED), `${a} ${b} ${c} ${t}`).toEqual([])
            expect(styleProblems(r), `${a} ${b} ${c} ${t}`).toEqual([])
          }
        }
    expect(mains.size).toBe(64)
    expect(lines.size).toBe(6)
  })

  it('covers every seasonal strength across a year of time casts', () => {
    const strengths = new Set<string>()
    for (let m = 1; m <= 12; m++)
      for (const d of [3, 17]) {
        const cast = readPlumBlossom({ method: 'time', year: 2027, month: m, day: d, hour: 9 + (m % 5), minute: 0 })
        strengths.add(cast.season!.bodyStrength)
        check(plumReading(cast, 'general'))
      }
    expect(strengths.size).toBeGreaterThanOrEqual(4)
  })

  it('keeps the verdict in step with the detail', () => {
    for (const [a, b, c] of [[1, 1, 1], [2, 7, 4], [6, 3, 5], [8, 4, 2]]) {
      const cast = readPlumBlossom({ method: 'three-numbers', a, b, c })
      const r = plumReading(cast, 'general')
      const word = { good: 'good', mixed: 'mixed', poor: 'difficult' }[cast.outlook]
      expect(r.plainHeadline).toContain(`look ${word}`)
      expect(r.sections[0].plain![0]).toContain(`the signs are ${word}`)
    }
  })
})
