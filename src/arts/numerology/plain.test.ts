import { describe, expect, it } from 'vitest'
import { computeChart, type ChartInput } from '../../chart/engine/chart.ts'
import { plainProblems } from '../../reading/plainCheck.ts'
import type { Reading } from '../../reading/types.ts'
import type { NameEntry } from './names.ts'
import { numerologyChart, numerologyReading } from './reading.ts'

// Numerology words a newcomer would not know. Plain mode must not use them.
const BANNED = [
  'Life Path',
  'Expression number',
  'Soul Urge',
  'Personality number',
  'Maturity',
  'master number',
  'karmic',
  'karma',
  'Pinnacle',
  'Essence',
  'transit',
  'Personal Year',
  'Personal Month',
  'Universal Year',
  'Pythagorean',
  'Chaldean',
  'Cheiro',
  'Decoz',
  'Hidden Passion',
  'Subconscious Self',
  'Cornerstone',
  'Capstone',
  'Balance number',
  'Birthday number',
  'compound',
  'reduce',
  'vowel',
  'consonant',
  'octave',
  'Rahu',
  'Ketu',
  'Saturn',
  'Mercury',
  'Jupiter',
  'kalakini',
  'Misfortune letters',
]

const base = (date: ChartInput['date'], time: ChartInput['time'], timeZone: string, gender: ChartInput['gender']) =>
  computeChart({ date, time, timeZone, gender, useTrueSolarTime: false, ziHourRule: 'next-day' })

const po = base({ year: 1994, month: 4, day: 15 }, { hour: 9, minute: 31 }, 'Asia/Bangkok', 'male')
const london = base({ year: 1987, month: 11, day: 3 }, { hour: 22, minute: 10 }, 'Europe/London', 'female')
const tokyo = base({ year: 2000, month: 2, day: 29 }, { hour: 5, minute: 45 }, 'Asia/Tokyo', 'male')
const today = new Date('2026-12-15T05:00:00Z')

function check(r: Reading) {
  expect(plainProblems(r, BANNED)).toEqual([])
  for (const s of r.sections) {
    expect(s.plainTitle, s.id).toBeTruthy()
    expect(s.plain?.length, s.id).toBeGreaterThan(0)
    expect(s.plain!.length, s.id).toBeLessThanOrEqual(3)
    for (const p of [s.plainTitle!, ...s.plain!]) {
      expect(p, s.id).not.toMatch(/undefined|NaN|\s[-–—]\s|—|–/)
      expect(p.split(/(?<=[.!?])\s+/).length, `${s.id}: ${p}`).toBeLessThanOrEqual(3)
    }
  }
  expect(r.plainHeadline).not.toMatch(/undefined|NaN/)
}

const cases: [string, ReturnType<typeof base>, NameEntry][] = [
  ['Po, name, nickname and Thai name', po, { birth: 'Somchai Jaidee', current: 'Po Jaidee', thai: 'สมชาย ใจดี' }],
  ['Po, date only', po, {}],
  ['London, three names', london, { birth: 'Eleanor Mary Whitfield', current: 'Ellie Carter' }],
  ['Tokyo, leap day', tokyo, { birth: 'Kenji Yamamoto' }],
  ['Tokyo, Thai script only', tokyo, { thai: 'มิลิน ถิ่นไทใจดี' }],
]

describe('numerology plain English', () => {
  for (const [label, chart, names] of cases)
    it(label, () => {
      const r = numerologyReading(numerologyChart(chart, names, today))
      check(r)
    })

  it('different people get different plain text', () => {
    const a = numerologyReading(numerologyChart(po, { birth: 'Somchai Jaidee' }, today))
    const b = numerologyReading(numerologyChart(london, { birth: 'Eleanor Mary Whitfield' }, today))
    const c = numerologyReading(numerologyChart(tokyo, { birth: 'Kenji Yamamoto' }, today))
    expect(new Set([a.plainHeadline, b.plainHeadline, c.plainHeadline]).size).toBe(3)
    const all = (r: Reading) => r.sections.map((s) => s.plain!.join(' ')).join(' ')
    expect(new Set([all(a), all(b), all(c)]).size).toBe(3)
    const lp = (r: Reading) => r.sections.find((s) => s.id === 'lifepath')!.plain!.join(' ')
    expect(lp(a)).not.toBe(lp(b))
  })

  it("Po's plain reading matches the detail", () => {
    const r = numerologyReading(numerologyChart(po, { birth: 'Somchai Jaidee' }, today))
    expect(r.headline).toContain('Life Path 15/6')
    expect(r.plainHeadline).toContain('natural carer')
    expect(r.plainHeadline).toContain('2026 is a slower year for patience and teamwork')
    expect(r.sections.find((s) => s.id === 'timing')!.plain![0]).toContain('2026')
    expect(r.sections.find((s) => s.id === 'timing')!.plain![1]).toContain('extra sensitivity')
  })

  it('every branch passes across many birth dates, names and days', () => {
    const names = ['Anna Lee', 'Christopher Robin Milne', 'Yvonne Ayers Lynn', 'Mary Jane Watson', 'Bo Ng', 'Zachary Quinn Taylor']
    const thai = ['สมชาย ใจดี', 'มิลิน ถิ่นไทใจดี', 'กมล']
    let n = 0
    for (let year = 1940; year <= 2015; year += 3)
      for (const [month, day] of [
        [1, 1],
        [2, 29],
        [4, 13],
        [5, 15],
        [9, 19],
        [11, 22],
        [12, 31],
      ]) {
        if (month === 2 && day === 29 && year % 4) continue
        const chart = base({ year, month, day }, { hour: 6, minute: 0 }, 'Europe/London', 'female')
        const entry: NameEntry = { birth: names[n % names.length], current: n % 3 ? undefined : 'Sam Lee', thai: n % 2 ? thai[n % thai.length] : undefined }
        const r = numerologyReading(numerologyChart(chart, n % 7 ? entry : {}, new Date(Date.UTC(2020 + (n % 12), n % 12, 1 + (n % 27)))))
        check(r)
        n++
      }
    expect(n).toBeGreaterThan(150)
  })
})
