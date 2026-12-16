import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { nineStarChart } from './ninestar.ts'
import { nineStarReading } from './reading.ts'
import { NATURE_BRIEF, TH } from './words.th.ts'
import { EN } from './words.ts'

const chart = (input: Partial<ChartInput> & Pick<ChartInput, 'date' | 'time' | 'timeZone' | 'gender'>) =>
  nineStarChart(computeChart({ longitude: 0, latitude: 0, useTrueSolarTime: false, ziHourRule: 'next-day', ...input } as ChartInput))
const today = new Date('2026-12-15T05:00:00Z')

describe('Nine Star Ki in Thai', () => {
  it('has every table filled for every key', () => {
    for (const k of Object.keys(EN.starText)) {
      const s = Number(k) as keyof typeof TH.starText
      for (const f of Object.keys(EN.starText[s]) as (keyof (typeof EN.starText)[1])[]) expect(TH.starText[s][f], `${k}.${f}`).toBeTruthy()
      expect(TH.starText[s].nature.startsWith(NATURE_BRIEF[s]), `nature ${k}`).toBe(true)
    }
    for (const k of Object.keys(EN.palaceTheme) as (keyof typeof EN.palaceTheme)[]) {
      expect(TH.palaceTheme[k].text).toBeTruthy()
      expect(TH.periodPlain[k].short).toBeTruthy()
      if (k !== 'C') expect(TH.keisha[k]).toBeTruthy()
    }
  })

  it('reads every year star, month star and birth month in Thai with plain Thai and no English left', () => {
    for (let y = 1980; y < 1989; y++)
      for (const m of [1, 3, 6, 9, 12]) {
        const r = nineStarReading(chart({ date: { year: y, month: m, day: 15 }, time: { hour: 12, minute: 0 }, timeZone: 'Asia/Bangkok', gender: 'female' }), today, 'th')
        expect(plainProblems(r, [], 'th')).toEqual([])
        const all = [r.headline, r.plainHeadline!, ...r.sections.flatMap((s) => [s.title, s.plainTitle!, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]
        for (const t of all) expect(t, t).not.toMatch(/\b(the|and|your|you|star|month|year)\b/i)
      }
  })
})
