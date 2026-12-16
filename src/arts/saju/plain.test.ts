import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { sajuChart } from './chart.ts'
import { sajuReading } from './reading.ts'

/** Saju words a newcomer would not know. */
const BANNED = [
  'saju', 'pillar', 'pillars', 'stem', 'stems', 'branch', 'branches', 'day master', 'yongsin', 'useful god', 'daeun', 'seun', 'samjae',
  'shinsal', 'gongmang', 'palace', 'ten gods', 'gisin', 'huisin', 'eokbu', 'johu', 'yin', 'yang', 'qi', 'element', 'elements',
  'peach blossom', 'life stage', 'luck pillar', 'clash', 'punishment',
]

const chart = (input: Partial<ChartInput> & Pick<ChartInput, 'date' | 'time' | 'timeZone' | 'gender'>) =>
  sajuChart(computeChart({ longitude: 0, latitude: 0, useTrueSolarTime: false, ziHourRule: 'next-day', ...input } as ChartInput))

const po = chart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male' })
const london = chart({ date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5, gender: 'female' })
const tokyo = chart({ date: { year: 2000, month: 2, day: 29 }, time: { hour: 5, minute: 45 }, timeZone: 'Asia/Tokyo', longitude: 139.7, latitude: 35.7, gender: 'male' })
const noTime = chart({ date: { year: 1975, month: 8, day: 21 }, time: null, timeZone: 'Asia/Seoul', longitude: 127, latitude: 37.5, gender: 'female' })
const today = new Date('2026-12-15T05:00:00Z')

describe('Saju plain-English mode', () => {
  it('uses Po’s pillars', () => {
    expect(po.pillars.map((p) => p.stem + p.branch)).toEqual(['甲戌', '戊辰', '辛未', '癸巳'])
  })

  for (const [name, c] of [['Po', po], ['London 1987', london], ['Tokyo 2000', tokyo], ['no birth time', noTime]] as const) {
    it(`is plain for ${name}`, () => {
      const r = sajuReading(c, today)
      expect(plainProblems(r, BANNED)).toEqual([])
      for (const s of r.sections) {
        expect(s.plainTitle, s.id).toBeTruthy()
        expect(s.plain?.length, s.id).toBeGreaterThan(0)
        for (const p of s.plain!) {
          expect(p.split(/(?<=[.!?])\s+/).length, p).toBeLessThanOrEqual(3)
          expect(p, p).not.toMatch(/ [–—-] |undefined|NaN/)
        }
      }
    })
  }

  it('covers the optional sections and the no-time note', () => {
    expect(sajuReading(po, today).sections.map((s) => s.id)).toContain('relations')
    expect(sajuReading(noTime, today).sections[0].plain!.join(' ')).toMatch(/birth time is not known/)
  })

  it('stays plain across many birth dates and both genders', () => {
    for (let i = 0; i < 120; i++) {
      const c = chart({
        date: { year: 1930 + ((i * 7) % 90), month: 1 + ((i * 5) % 12), day: 1 + ((i * 11) % 28) },
        time: i % 9 === 0 ? null : { hour: (i * 13) % 24, minute: (i * 17) % 60 },
        timeZone: 'Asia/Seoul',
        longitude: 127,
        latitude: 37.5,
        gender: i % 2 ? 'female' : 'male',
      })
      const r = sajuReading(c, new Date(Date.UTC(2020 + (i % 10), i % 12, 10)))
      expect(plainProblems(r, BANNED), `case ${i}`).toEqual([])
    }
  })

  it('is personal: different charts read differently and agree with the detail', () => {
    const a = sajuReading(po, today)
    const b = sajuReading(london, today)
    const c = sajuReading(tokyo, today)
    expect(new Set([a.plainHeadline, b.plainHeadline, c.plainHeadline]).size).toBe(3)
    expect(a.plainHeadline).toMatch(/polished jewel/)
    expect(a.plainHeadline).toMatch(/shine most with growth, learning and fresh starts/) // wood balances Po
    for (const r of [a, b, c])
      for (const id of ['year', 'nextyear']) {
        const s = r.sections.find((x) => x.id === id)!
        const word = { favourable: 'helpful', mixed: 'mixed', challenging: 'demanding' }[s.tone!]
        expect(s.plain!.join(' ')).toContain(`looks ${word}`)
      }
  })
})
