import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { assessPillar, flowYears } from './flow.ts'
import { PLAIN_LUCK, plainFacts } from './plainLuck.ts'

const chart = computeChart({ useTrueSolarTime: false, ziHourRule: 'next-day', date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, gender: 'male' })
const simple = chart.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
const s = chart.analysis.strength

describe('plain luck words', () => {
  it('says every year and period without Bazi terms', () => {
    const out: string[] = []
    for (const lang of ['en', 'th'] as const) {
      for (const l of chart.luck.pillars) {
        const f = plainFacts(assessPillar(l.stem, l.branch, simple, s), s)
        const line = PLAIN_LUCK[lang].period(f, { from: l.startYear, to: l.endYear, mid: l.startYear + 5 })
        out.push(line)
        expect(line).not.toMatch(/[一-鿿]/)
        for (const y of flowYears(l.startYear, l.endYear, 1994, simple, s)) {
          const yl = PLAIN_LUCK[lang].year(plainFacts(y, s))
          out.push(`  ${y.year} ${y.verdict}: ${yl}`)
          expect(yl).not.toMatch(/[一-鿿]|undefined/)
        }
      }
    }
    expect(out.length).toBeGreaterThan(20)
  })
})
