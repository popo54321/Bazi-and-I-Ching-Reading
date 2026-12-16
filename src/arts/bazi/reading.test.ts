import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { baziReading } from './reading.ts'

const po = computeChart({
  date: { year: 1994, month: 4, day: 15 },
  time: { hour: 9, minute: 31 },
  timeZone: 'Asia/Bangkok',
  longitude: 100.5,
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
})

describe('baziReading', () => {
  const r = baziReading(po, new Date(2026, 11, 15))
  it('builds every main section', () => {
    const ids = r.sections.map((s) => s.id)
    for (const id of ['self', 'balance', 'pattern', 'tengods', 'career', 'love', 'health', 'family', 'stars', 'luck', 'years', 'advice']) expect(ids).toContain(id)
  })
  it('describes the 辛 Day Master and useful elements', () => {
    expect(r.headline).toContain('辛 Metal Day Master')
    expect(r.headline).toMatch(/Wood/)
    expect(r.headline).toMatch(/Water/)
    expect(r.sections[0].paragraphs[0]).toContain('jewellery')
  })
  it('covers the current luck pillar and three years', () => {
    const luck = r.sections.find((s) => s.id === 'luck')!
    expect(luck.paragraphs.join(' ')).toMatch(/Now, \d{4} to \d{4}/)
    const years = r.sections.find((s) => s.id === 'years')!
    expect(years.paragraphs).toHaveLength(3)
    expect(years.paragraphs[0]).toContain('2026')
  })
  it('has no empty text', () => {
    for (const s of r.sections) for (const p of [...s.paragraphs, ...(s.bullets ?? [])]) expect(p.trim().length).toBeGreaterThan(0)
  })
})
