import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { baziReading } from './reading.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { Reading } from '../../reading/types.ts'

// Art terms a newcomer would not know. Plain mode must not use any of them.
const BANNED = [
  'Day Master', 'stem', 'stems', 'branch', 'branches', 'pillar', 'pillars', 'palace', 'palaces', 'Ten Gods', 'Ten God', 'Bazi',
  'yin', 'yang', 'qi', 'Void', 'Nobleman', 'Peach Blossom', 'Companion', 'Companions', 'Resource', 'Output', 'Wealth', 'Hidden Stems',
  'Ming Gua', 'Hurting Officer', 'Seven Killings', 'luck pillar', 'Na Yin', 'favourable element', 'useful element',
]

/** Extra house-style checks beyond plainProblems. */
function styleProblems(r: Reading): string[] {
  const out: string[] = []
  for (const s of r.sections) {
    for (const p of s.plain ?? []) {
      const n = p.split(/(?<=[.!?])\s+/).length
      if (n > 3) out.push(`${s.id}: ${n} sentences in "${p}"`)
      if (!p.trim()) out.push(`${s.id}: empty paragraph`)
    }
    for (const t of [r.plainHeadline ?? '', s.plainTitle ?? '', ...(s.plain ?? [])]) {
      if (/\s[-–—]\s|[–—]/.test(t)) out.push(`${s.id}: dash in "${t}"`)
      if (/\b(he|she|him|her|his|hers)\b/i.test(t)) out.push(`${s.id}: gendered word in "${t}"`)
      if (/\b(color|favor|center|organization)\w*/i.test(t)) out.push(`${s.id}: American spelling in "${t}"`)
      if (/undefined|NaN|\$\{/.test(t)) out.push(`${s.id}: broken text "${t}"`)
    }
  }
  return out
}

const base = { useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const chart = (i: Omit<ChartInput, 'useTrueSolarTime' | 'ziHourRule'>) => computeChart({ ...base, ...i })

const po = chart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, gender: 'male' })
const london = chart({ date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, gender: 'female' })
const tokyo = chart({ date: { year: 2000, month: 2, day: 29 }, time: { hour: 5, minute: 45 }, timeZone: 'Asia/Tokyo', longitude: 139.7, gender: 'female' })
const noTime = chart({ date: { year: 2000, month: 2, day: 29 }, time: null, timeZone: 'Asia/Tokyo', longitude: 139.7, gender: 'male' })
const today = new Date(2026, 11, 15)

describe('Bazi reading in plain English', () => {
  it("builds Po's chart from 甲戌 戊辰 辛未 癸巳", () => {
    expect(po.pillars.map((p) => p.stem + p.branch)).toEqual(['甲戌', '戊辰', '辛未', '癸巳'])
  })

  for (const [name, c] of [['Po', po], ['London 1987', london], ['Tokyo 2000', tokyo], ['Tokyo, time unknown', noTime]] as const) {
    it(`is plain and complete for ${name}`, () => {
      const r = baziReading(c, today)
      expect(plainProblems(r, BANNED)).toEqual([])
      expect(styleProblems(r)).toEqual([])
      for (const s of r.sections) {
        expect(s.plainTitle, s.id).toBeTruthy()
        expect(s.plain?.length, s.id).toBeGreaterThan(0)
      }
    })
  }

  it('gives different charts different plain text', () => {
    const a = baziReading(po, today)
    const b = baziReading(london, today)
    expect(a.plainHeadline).not.toEqual(b.plainHeadline)
    const self = (r: Reading) => r.sections.find((s) => s.id === 'self')!.plain!.join(' ')
    expect(self(a)).toContain('jewellery')
    expect(self(b)).not.toEqual(self(a))
  })

  it('agrees with the detail on the verdicts for the decade and the years', () => {
    const r = baziReading(po, today)
    const luck = r.sections.find((s) => s.id === 'luck')!
    const word = { favourable: 'supportive', mixed: 'mixed', challenging: 'demanding' } as const
    if (luck.tone) expect(luck.plain![0]).toContain(`a ${word[luck.tone]} ten-year stretch`)
    const years = r.sections.find((s) => s.id === 'years')!
    expect(years.plain).toHaveLength(3)
    years.paragraphs.forEach((p, i) => {
      const v = /brings the elements your chart needs/.test(p) ? 'a good year' : /brings a mix/.test(p) ? 'a mixed year' : 'a year to tread carefully'
      expect(years.plain![i]).toContain(v)
    })
  })

  it('covers the case before the first ten-year stretch starts', () => {
    const baby = chart({ date: { year: 2025, month: 6, day: 1 }, time: { hour: 8, minute: 0 }, timeZone: 'Europe/London', gender: 'male' })
    const r = baziReading(baby, today)
    expect(r.sections.find((s) => s.id === 'luck')!.plain![0]).toMatch(/first ten-year stretch/)
    expect(plainProblems(r, BANNED)).toEqual([])
    expect(styleProblems(r)).toEqual([])
  })

  it('stays plain across many charts and every optional section', () => {
    const seen = new Set<string>()
    const problems: string[] = []
    for (let i = 0; i < 240; i++) {
      const year = 1940 + ((i * 7) % 90)
      const month = 1 + ((i * 5) % 12)
      const day = 1 + ((i * 11) % 28)
      const time = i % 9 === 0 ? null : { hour: (i * 13) % 24, minute: (i * 17) % 60 }
      const c = chart({ date: { year, month, day }, time, timeZone: i % 2 ? 'Asia/Bangkok' : 'Europe/London', gender: i % 2 ? 'male' : 'female' })
      const r = baziReading(c, today)
      for (const s of r.sections) seen.add(s.id)
      problems.push(...plainProblems(r, BANNED).map((p) => `${year}-${month}-${day}: ${p}`))
      problems.push(...styleProblems(r).map((p) => `${year}-${month}-${day}: ${p}`))
    }
    expect(problems).toEqual([])
    for (const id of ['self', 'balance', 'pattern', 'tengods', 'career', 'love', 'health', 'family', 'stars', 'interactions', 'luck', 'years', 'advice', 'palaces']) expect(seen).toContain(id)
  })
})
