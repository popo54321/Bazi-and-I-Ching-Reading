import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { rasiSvg, thaiChart } from './thai.ts'
import { thaiReading, thaiText } from './reading.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import { EN } from './words.ts'
import { TH } from './words.th.ts'

const po = computeChart({
  date: { year: 1994, month: 4, day: 15 },
  time: { hour: 9, minute: 31 },
  timeZone: 'Asia/Bangkok',
  longitude: 100.5,
  latitude: 13.75,
  gender: 'male',
  useTrueSolarTime: false,
  ziHourRule: 'next-day',
})
const today = new Date('2026-12-15T05:00:00Z')

describe('Thai chart', () => {
  const c = thaiChart(po, today)
  it('matches the traditional calculation for a Friday birth in Bangkok', () => {
    expect(c.weekday.planet).toBe(6)
    expect(c.lagna?.sign).toBe(1) // Taurus
    expect(c.planets.find((p) => p.key === 'sun')!.sign).toBe(0)
    expect(c.planets.find((p) => p.key === 'saturn')!.dignities).toContain('kaset')
    expect(c.lunar.label).toBe('ขึ้น 5 ค่ำ เดือน 5')
    expect(c.animal).toBe('จอ')
    expect(rasiSvg(c)).toMatch(/^<svg/)
    expect(c.houses![0].sign).toBe(1)
  })
  it('works out life periods', () => {
    expect(c.maha.lord.planet).toBe(2)
    expect(c.mahaRound).toHaveLength(8)
    expect(c.mahaRound[0].lord).toBe(6)
    expect(c.mahaRound[2].start).toEqual({ year: 2021, month: 4, day: 15 })
  })
  it('writes a full reading', () => {
    const r = thaiReading(c)
    expect(r.sections.map((s) => s.id)).toEqual(expect.arrayContaining(['core', 'lord', 'planets', 'houses', 'taksa', 'periods', 'advice']))
    expect(thaiText(c)).toContain('ลัคนา')
  })
  it('handles an unknown birth time', () => {
    const u = computeChart({ date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok', gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' })
    const c2 = thaiChart(u, today)
    expect(c2.lagna).toBeUndefined()
    expect(thaiReading(c2).sections.length).toBeGreaterThan(4)
  })
})

describe('Thai reading in Thai', () => {
  // Plain mode should read as everyday Thai: none of the art's own terms.
  const JARGON_TH = ['ลัคนา', 'ภพ', 'เจ้าเรือน', 'ตนุเศษ', 'ทักษา', 'ฤกษ์', 'พักร์', 'อุจ', 'นิจ', 'เกษตร', 'กุม', 'เล็ง', 'ดาวจร', 'ราศี', 'ศุภเคราะห์', 'นิรายนะ']
  const places = [
    { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75 },
    { timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5 },
    { timeZone: 'Asia/Bangkok' },
  ]
  const inputs: Parameters<typeof computeChart>[0][] = []
  for (let y = 1950; y <= 2015; y += 5)
    for (const [m, h] of [[1, 3], [4, 9], [7, 20], [10, 14]] as const)
      for (const p of places) inputs.push({ date: { year: y, month: m, day: 1 + (y % 27) }, time: { hour: h, minute: 10 }, gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day', ...p })
  inputs.push({ date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' })

  it('has Thai for every table key', () => {
    const tables = ['planetText', 'dignity', 'weekday', 'taksa', 'letters', 'reuk', 'maha', 'aspect', 'pair', 'direction', 'directionPlain', 'kala', 'plainBody', 'plainDay', 'plainMaha', 'plainReuk'] as const
    for (const t of tables) {
      const en = EN[t] as Record<string, unknown>
      const th = TH[t] as Record<string, unknown>
      for (const k of Object.keys(en)) {
        expect(th[k], `${t}.${k}`).toBeTruthy()
        if (typeof en[k] === 'object') for (const f of Object.keys(en[k] as object)) if (f !== 'hex' && f !== 'good' && f !== 'strength') expect((th[k] as Record<string, string>)[f], `${t}.${k}.${f}`).toBeTruthy()
      }
    }
    for (const t of ['signText', 'houseText', 'plainHouse', 'plainArea'] as const) expect(TH[t]).toHaveLength(EN[t].length)
  })

  it(`reads ${inputs.length} charts in Thai with plain Thai and no English left`, () => {
    for (const input of inputs) {
      const r = thaiReading(thaiChart(computeChart(input), today), 'th')
      expect(plainProblems(r, [], 'th')).toEqual([])
      const plain = [r.plainHeadline!, ...r.sections.flatMap((s) => [s.plainTitle!, ...(s.plain ?? [])])]
      for (const t of plain) for (const j of JARGON_TH) expect(t.includes(j), `"${j}" in ${t}`).toBe(false)
      const all = [r.headline, ...plain, ...r.sections.flatMap((s) => [s.title, s.native ?? '', ...s.paragraphs, ...(s.bullets ?? [])])]
      for (const t of all) expect(t, t).not.toMatch(/[A-Za-z]|undefined|NaN/)
      expect(r.headline).toContain('คนเกิดวัน')
    }
  })

  it('writes years in พ.ศ.', () => {
    const r = thaiReading(thaiChart(po, today), 'th')
    expect(r.sections.find((s) => s.id === 'core')!.paragraphs[0]).toContain('พ.ศ. 2537')
    expect(r.sections.find((s) => s.id === 'periods')!.bullets!.join(' ')).toMatch(/25\d\d/)
  })
})
