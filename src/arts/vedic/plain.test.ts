import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { Reading } from '../../reading/types.ts'
import { vedicFromChart, vedicReading } from './reading.ts'
import { vedicChart } from './vedic.ts'

/** Words a newcomer to Indian astrology would not know. */
const BANNED = [
  'lagna', 'ascendant', 'house', 'houses', 'nakshatra', 'nakshatras', 'dasha', 'mahadasha', 'antardasha', 'pratyantardasha', 'Vimshottari',
  'rashi', 'graha', 'bhava', 'kendra', 'trikona', 'dusthana', 'drishti', 'aspect', 'aspects', 'trine', 'lord', 'lords',
  'exalted', 'debilitated', 'moolatrikona', 'retrograde', 'combust', 'vargottama', 'navamsa', 'dasamsa', 'D9', 'D10',
  'yoga', 'yogas', 'dosha', 'doshas', 'Kuja', 'Mangal', 'Kemadruma', 'Kaal Sarp', 'Sade Sati', 'Ashtama', 'Kantaka',
  'Rahu', 'Ketu', 'Jyotish', 'sidereal', 'ayanamsa', 'Lahiri', 'panchang', 'tithi', 'karana', 'vara', 'paksha', 'Shukla', 'Krishna',
  'pada', 'gana', 'mantra', 'upaya', 'Chandra', 'Surya', 'Shani', 'Bhadra', 'Vishti', 'Parashari',
]

const today = new Date(Date.UTC(2026, 11, 15))
const input = (date: ChartInput['date'], time: ChartInput['time'], timeZone: string, latitude: number, longitude: number, gender: 'male' | 'female'): ChartInput => ({
  date, time, timeZone, latitude, longitude, gender, useTrueSolarTime: false, ziHourRule: 'next-day',
})

const PEOPLE: [string, ChartInput][] = [
  ['Po, Bangkok 1994', input({ year: 1994, month: 4, day: 15 }, { hour: 9, minute: 31 }, 'Asia/Bangkok', 13.75, 100.5, 'male')],
  ['woman, London 1987', input({ year: 1987, month: 11, day: 3 }, { hour: 22, minute: 10 }, 'Europe/London', 51.51, -0.13, 'female')],
  ['Tokyo, leap day 2000', input({ year: 2000, month: 2, day: 29 }, { hour: 5, minute: 45 }, 'Asia/Tokyo', 35.69, 139.69, 'male')],
  ['Po without a birth time', input({ year: 1994, month: 4, day: 15 }, null, 'Asia/Bangkok', 13.75, 100.5, 'male')],
]

const readingFor = (i: ChartInput) => vedicReading(vedicFromChart(computeChart(i)), { gender: i.gender === 'female' ? 'female' : 'male', today })

function expectPlain(r: Reading) {
  expect(plainProblems(r, BANNED)).toEqual([])
  for (const s of r.sections) {
    expect(s.plainTitle, s.id).toBeTruthy()
    expect(s.plain?.length, s.id).toBeGreaterThan(0)
    for (const p of [r.plainHeadline!, s.plainTitle!, ...s.plain!]) {
      expect(p).not.toMatch(/undefined|NaN|\$\{|\s[–—-]\s/)
      for (const sentence of p.split(/(?<=[.!?])\s+/)) expect(sentence.split(/\s+/).length).toBeLessThanOrEqual(32)
    }
    expect(s.plain!.length).toBeLessThanOrEqual(3)
  }
}

describe('Vedic plain-English mode', () => {
  for (const [name, i] of PEOPLE) {
    it(`is plain for ${name}`, () => expectPlain(readingFor(i)))
  }

  it('is personal: different charts give different plain text', () => {
    const texts = PEOPLE.slice(0, 3).map(([, i]) => {
      const r = readingFor(i)
      return [r.plainHeadline, ...r.sections.map((s) => s.plain!.join(' '))].join('\n')
    })
    expect(new Set(texts).size).toBe(3)
    const heads = PEOPLE.slice(0, 3).map(([, i]) => readingFor(i).plainHeadline)
    expect(new Set(heads).size).toBe(3)
  })

  it('reads Po as steady and in a chapter of growth', () => {
    const r = readingFor(PEOPLE[0][1])
    expect(r.plainHeadline).toContain('steady and patient')
    expect(r.plainHeadline).toContain('growth and learning')
    expect(r.sections.find((s) => s.id === 'dasha')?.plain?.join(' ')).toContain('growth')
  })

  it('agrees with the detail on Saturn’s testing years', () => {
    // London, 1987: the detailed reading says Sade Sati is running now.
    const r = readingFor(PEOPLE[1][1])
    const ss = r.sections.find((s) => s.id === 'sadesati')!
    expect(ss.title).toContain('now running')
    expect(ss.plainTitle).toContain('happening now')
    // Tokyo, 2000: the Mars check is present in the detail, so the plain text flags it too.
    const t = readingFor(PEOPLE[2][1])
    expect(t.sections.find((s) => s.id === 'love')!.paragraphs.join(' ')).toContain('present')
    expect(t.sections.find((s) => s.id === 'love')!.plain!.join(' ')).toContain('would flag')
  })

  it('covers every branch across many random births', { timeout: 30000 }, () => {
    let seed = 11
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const ids = new Set<string>()
    for (let i = 0; i < 40; i++) {
      const ms = Date.UTC(1900 + Math.floor(rnd() * 125), Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28), Math.floor(rnd() * 24), Math.floor(rnd() * 60))
      const timeKnown = rnd() > 0.2
      const c = vedicChart({ utcMillis: ms, timeKnown, latitude: -50 + rnd() * 110, longitude: -180 + rnd() * 360, timeZone: 'UTC', offsetMinutes: 0 })
      const r = vedicReading(c, { today, gender: rnd() > 0.5 ? 'female' : 'male' })
      expectPlain(r)
      for (const s of r.sections) ids.add(s.id)
    }
    expect([...ids].sort()).toEqual(['dasha', 'doshas', 'health', 'houses', 'lagna', 'love', 'moon', 'overview', 'panchang', 'planets', 'remedies', 'sadesati', 'sun', 'work', 'yogas'])
  })
})
