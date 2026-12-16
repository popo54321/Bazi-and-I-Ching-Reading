import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { nineStarChart } from './ninestar.ts'
import { nineStarReading } from './reading.ts'

/** Nine Star Ki words a newcomer would not know. */
const BANNED = [
  'honmei', 'getsumei', 'nichimei', 'keisha', 'kigaku', 'palace', 'trigram', 'tilt', 'Lo Shu', 'Dark Sword', 'solar term',
  'centre star', 'month star', 'year star', 'element', 'elements', 'yin', 'yang', 'board',
]

const chart = (input: Partial<ChartInput> & Pick<ChartInput, 'date' | 'time' | 'timeZone' | 'gender'>) =>
  nineStarChart(computeChart({ longitude: 0, latitude: 0, useTrueSolarTime: false, ziHourRule: 'next-day', ...input } as ChartInput))

const po = chart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male' })
const london = chart({ date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5, gender: 'female' })
const tokyo = chart({ date: { year: 2000, month: 2, day: 29 }, time: { hour: 5, minute: 45 }, timeZone: 'Asia/Tokyo', longitude: 139.7, latitude: 35.7, gender: 'male' })
const today = new Date('2026-12-15T05:00:00Z')

describe('Nine Star Ki plain-English mode', () => {
  for (const [name, c] of [['Po', po], ['London 1987', london], ['Tokyo 2000', tokyo]] as const) {
    it(`is plain for ${name}`, () => {
      const r = nineStarReading(c, today)
      expect(plainProblems(r, BANNED)).toEqual([])
      for (const s of r.sections) {
        expect(s.plainTitle, s.id).toBeTruthy()
        expect(s.plain?.length, s.id).toBeGreaterThan(0)
        for (const p of s.plain!) {
          expect(p.split(/(?<=[.!?])\s+/).length, p).toBeLessThanOrEqual(3)
          expect(p, p).not.toMatch(/ [–—-] |undefined|NaN|°/)
        }
      }
    })
  }

  it('stays plain for every main sign, the no-tilt case and every month of the year', () => {
    const seen = new Set<number>()
    let noTilt = false
    for (let i = 0; i < 108; i++) {
      const c = chart({ date: { year: 1950 + i, month: 1 + (i % 12), day: 10 + (i % 15) }, time: { hour: 12, minute: 0 }, timeZone: 'Asia/Tokyo', gender: i % 2 ? 'female' : 'male' })
      seen.add(c.honmei)
      if (!c.keisha) noTilt = true
      const r = nineStarReading(c, new Date(Date.UTC(2024 + (i % 6), i % 12, 15)))
      expect(plainProblems(r, BANNED), `case ${i}`).toEqual([])
    }
    // Born in the 申 month of a 五黄 year: main and month sign are both five, so there is no tilt.
    const five = chart({ date: { year: 1995, month: 8, day: 15 }, time: { hour: 12, minute: 0 }, timeZone: 'Asia/Tokyo', gender: 'female' })
    if (!five.keisha) noTilt = true
    expect(plainProblems(nineStarReading(five, today), BANNED)).toEqual([])
    expect(seen.size).toBe(9)
    expect(noTilt).toBe(true)
  })

  it('is personal and agrees with the detail', () => {
    const a = nineStarReading(po, today)
    const b = nineStarReading(london, today)
    expect(a.plainHeadline).not.toBe(b.plainHeadline)
    expect(a.sections[0].plain!.join(' ')).toMatch(/number is six, called Six White Metal/)
    // Po's 2026 year sits in the north: the detail calls it the low point, and so does the plain text.
    expect(a.sections.find((s) => s.id === 'year')!.plain![0]).toMatch(/quiet, low-energy time/)
  })
})
