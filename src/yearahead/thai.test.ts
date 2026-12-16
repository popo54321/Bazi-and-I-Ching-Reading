import { describe, expect, it } from 'vitest'
import { computeChart } from '../chart/engine/chart.ts'
import { gdPerson } from '../calendar/gooddays/person.ts'
import { yearAhead } from './yearAhead.ts'
import { EN } from './words.ts'
import { TH } from './words.th.ts'

const ENGLISH = /\b(the|and|your|you|of|in|to|for|month|year|period|return|star|palace|joins|faces|with|is|a|Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Ketu|Uranus|Neptune|Pluto|undefined|NaN)\b/

const base = { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const people = [
  { date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, gender: 'male' as const },
  { date: { year: 1961, month: 11, day: 2 }, time: { hour: 22, minute: 5 }, gender: 'female' as const },
  { date: { year: 1978, month: 1, day: 29 }, time: { hour: 4, minute: 50 }, gender: 'male' as const },
  { date: { year: 2001, month: 8, day: 8 }, time: { hour: 13, minute: 0 }, gender: 'female' as const },
  { date: { year: 1985, month: 6, day: 21 }, time: { hour: 18, minute: 45 }, gender: 'female' as const },
]

describe('Year ahead in Thai', () => {
  it('has a Thai name and method for every art', () => {
    for (const k of Object.keys(EN.art) as (keyof typeof EN.art)[]) {
      expect(TH.art[k]?.name, k).toBeTruthy()
      expect(TH.art[k]?.how, k).toBeTruthy()
    }
    expect(TH.months).toHaveLength(12)
  })

  it('writes every month and date in Thai with no English left', () => {
    for (const [i, input] of people.entries()) {
      const p = gdPerson(computeChart({ ...base, ...input }), 'x')
      for (const start of [{ year: 2026, month: 1 + i }, { year: 2028, month: 12 - i }]) {
        const ya = yearAhead(p, start, 12, 'th')
        // A numerology month says it all in its title, so it has no text.
        const lines = [...ya.months.flatMap((m) => [m.label, ...m.arts.flatMap((a) => [a.title, a.term, ...(a.art === 'numerology' ? [] : [a.text])])]), ...ya.events.flatMap((e) => [e.title, e.text, e.term])]
        expect(lines.length).toBeGreaterThan(30)
        for (const t of lines) {
          expect(t, t).toBeTruthy()
          expect(t, t).not.toMatch(ENGLISH)
        }
      }
    }
  })

  it('keeps the English for English', () => {
    const p = gdPerson(computeChart({ ...base, ...people[0] }), 'Po')
    const en = yearAhead(p, { year: 2027, month: 1 })
    expect(en.months[0].label).toBe('January 2027')
    expect(en.months[0].arts.find((a) => a.art === 'numerology')!.term).toBe('Personal Month 4')
  })
})
