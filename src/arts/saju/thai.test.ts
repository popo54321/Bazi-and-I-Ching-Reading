import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { sajuChart } from './chart.ts'
import { sajuReading } from './reading.ts'
import { EN } from './words.ts'
import { TH } from './words.th.ts'

const chart = (input: Partial<ChartInput> & Pick<ChartInput, 'date' | 'time' | 'timeZone' | 'gender'>) =>
  sajuChart(computeChart({ longitude: 127, latitude: 37.5, useTrueSolarTime: false, ziHourRule: 'next-day', ...input } as ChartInput))

/** Common English words that must not be left in a Thai line. */
const ENGLISH = /\b(the|and|your|you|with|from|year|years|pillar|pillars|stem|branch|day|month|element|clash|combine|towards|frame|harm|break|resentment|punishment|yang|yin|wood|fire|earth|metal|water|undefined)\b/i

describe('Korean Saju in Thai', () => {
  it('has every table filled for every key', () => {
    const tables = [
      'ilgan', 'dayMaster', 'stemPlain', 'animal', 'groupText', 'groupPlain', 'godName', 'stageName', 'pillarName', 'stageText', 'stagePlain', 'shinsal12Text', 'shinsalText',
      'relationText', 'spousePalace', 'elementHealth', 'elementLuck', 'elementPlain', 'bodyPlain', 'godPlain', 'partnerPlain', 'areaPlain',
      'specialPlain', 'twelvePlain', 'tensionPlain', 'verdictPlain', 'yearTip', 'chapterTip', 'verdictKo',
    ] as const
    for (const t of tables) {
      const en = EN[t] as Record<string, unknown>
      const th = TH[t] as Record<string, unknown>
      expect(Object.keys(th), t).toEqual(Object.keys(en))
      for (const k of Object.keys(en)) {
        const v = th[k]
        if (typeof v === 'object' && v) for (const [f, x] of Object.entries(v)) expect(x, `${t}.${k}.${f}`).toBeTruthy()
        else expect(v, `${t}.${k}`).toBeTruthy()
      }
    }
  })

  it('reads many charts in Thai with plain Thai and no English left', () => {
    for (let i = 0; i < 120; i++) {
      const c = chart({
        date: { year: 1930 + ((i * 7) % 90), month: 1 + ((i * 5) % 12), day: 1 + ((i * 11) % 28) },
        time: i % 7 === 0 ? null : { hour: (i * 13) % 24, minute: (i * 17) % 60 },
        timeZone: 'Asia/Seoul',
        gender: i % 2 ? 'female' : 'male',
      })
      const r = sajuReading(c, new Date(Date.UTC(2018 + (i % 12), i % 12, 10)), 'th')
      expect(plainProblems(r, [], 'th')).toEqual([])
      const all = [r.headline, r.plainHeadline!, ...r.sections.flatMap((s) => [s.title, s.plainTitle!, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]
      for (const t of all) expect(t, t).not.toMatch(ENGLISH)
      for (const t of r.sections.flatMap((s) => s.plain ?? [])) expect(t, t).not.toMatch(/[A-Za-z]/)
    }
  })
})
