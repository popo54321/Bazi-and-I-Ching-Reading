// ดาวเสวยอายุ (มหาทักษา), checked by hand against the rule in โคลวิถี หน้า 88–92 (the source
// suriyayatra cites): the planets take turns in the ทักษา order อาทิตย์ จันทร์ อังคาร พุธ เสาร์
// พฤหัสบดี ราหู ศุกร์, starting with the birth-day planet, for 6, 15, 8, 17, 10, 19, 12 and 21
// years (108 in all). The book counts 360-day years, so a whole number of years lands on the
// birthday.
//
// Worked example, born at noon on Wednesday 5 January 2000 (birth planet พุธ):
//   พุธ 17 years, age 0 to 17     5 Jan 2000 to 5 Jan 2017
//   เสาร์ 10 years, age 17 to 27   5 Jan 2017 to 5 Jan 2027
//   พฤหัสบดี 19, age 27 to 46      to 5 Jan 2046
//   ราหู 12, age 46 to 58          to 5 Jan 2058
//   ศุกร์ 21, age 58 to 79          to 5 Jan 2079
//   อาทิตย์ 6, age 79 to 85         to 5 Jan 2085
//   จันทร์ 15, age 85 to 100        to 5 Jan 2100
//   อังคาร 8, age 100 to 108
// On 15 December 2026 this person is 26, in the เสาร์ chapter, and พฤหัสบดี comes next.
import { describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import { mahaNowNext, thaiChart } from './thai.ts'
import { LifeChapter } from './ThaiView.tsx'

vi.mock('../../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../../i18n/lang.ts')>()
  return { ...real, useLang: () => [lang, real.setLang] as const }
})
let lang: 'en' | 'th' = 'en'

const born = (date: { year: number; month: number; day: number }) =>
  computeChart({ date, time: { hour: 12, minute: 0 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' })
const today = new Date('2026-12-15T05:00:00Z')

describe('ดาวเสวยอายุ', () => {
  const c = thaiChart(born({ year: 2000, month: 1, day: 5 }), today)

  it('runs the eight planets from the birth planet in the ทักษา order', () => {
    expect(c.weekday.planet).toBe(4)
    expect(c.mahaRound.map((r) => r.lord)).toEqual([4, 7, 5, 8, 6, 1, 2, 3])
    expect(c.mahaRound.map((r) => r.startAge)).toEqual([0, 17, 27, 46, 58, 79, 85, 100])
  })

  it('starts each chapter on a birthday, 108 years in all', () => {
    expect(c.mahaRound.map((r) => r.start)).toEqual([2000, 2017, 2027, 2046, 2058, 2079, 2085, 2100].map((year) => ({ year, month: 1, day: 5 })))
    const { ends } = mahaNowNext(c)
    expect(ends.at(-1)).toBe(108)
    expect(ends.map((e, i) => e - c.mahaRound[i].startAge)).toEqual([17, 10, 19, 12, 21, 6, 15, 8])
  })

  it('finds the chapter now and the next one', () => {
    const { now, next, ends, index } = mahaNowNext(c)
    expect(now.lord).toBe(7)
    expect(ends[index]).toBe(27)
    expect(next?.lord).toBe(5)
    expect(next?.start).toEqual({ year: 2027, month: 1, day: 5 })
  })

  it('gives a Sunday birth the round from อาทิตย์', () => {
    const s = thaiChart(born({ year: 2023, month: 1, day: 1 }), today)
    expect(s.weekday.planet).toBe(1)
    expect(s.mahaRound.map((r) => r.startAge)).toEqual([0, 6, 21, 29, 46, 56, 75, 87])
  })

  it('shows the chapter now and the next one in plain words, with the planet in grey', () => {
    lang = 'en'
    const en = renderToString(<LifeChapter chart={c} />)
    expect(en).toContain('Now: hard work, responsibility and slow building, from 5 Jan 2017 to 5 Jan 2027 (age 17 to 27).')
    expect(en).toContain('Next, from 5 Jan 2027, when you turn 27: growth, learning, mentors and a good name.')
    expect(en).toMatch(/class="small muted"> <!-- -->ดาวเสวย: Saturn \(เสาร์\)/)
    lang = 'th'
    const th = renderToString(<LifeChapter chart={c} />)
    expect(th).toContain('ตอนนี้ชีวิตเด่นเรื่องงานหนัก')
    expect(th).toContain('ช่วงต่อไปเริ่ม 5 ม.ค. 2570 ตอนอายุ 27 ปี')
    expect(th).not.toMatch(/[A-Za-z]{4,}(?![^<]*>)/)
  })
})
