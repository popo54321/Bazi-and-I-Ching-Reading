import { describe, expect, it } from 'vitest'
import { computeChart } from '../chart/engine/chart.ts'
import { gdPerson } from '../calendar/gooddays/person.ts'
import type { Tr } from '../i18n/lang.ts'
import { dayLuck, personLuck } from './forPerson.ts'
import type { ArtLuck } from './lucky.ts'

const ENGLISH = /\b(the|and|your|you|of|is|day|colour|number|Sun|Moon|Mars|Mercury|Jupiter|Venus|Saturn|Rahu|Wood|Fire|Earth|Metal|Water|White|Black|Red|undefined)\b/

const base = { timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const people = [
  { date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, gender: 'male' as const },
  { date: { year: 1961, month: 11, day: 2 }, time: { hour: 22, minute: 5 }, gender: 'female' as const },
  { date: { year: 1978, month: 1, day: 29 }, time: { hour: 4, minute: 50 }, gender: 'male' as const },
  { date: { year: 2001, month: 8, day: 8 }, time: { hour: 13, minute: 0 }, gender: 'female' as const },
]

/** Every piece of text in a list of art lucks. */
const texts = (list: ArtLuck[]): Tr[] =>
  list.flatMap((l) => [l.title, l.basis, ...(l.note ? [l.note] : []), ...l.rows.flatMap((r) => [r.occasion, ...(r.why ? [r.why] : []), ...r.colours.map((c) => c.name)])])

const check = (list: ArtLuck[]) => {
  for (const t of texts(list)) {
    expect(t.th, t.en).toBeTruthy()
    expect(t.th, t.th).not.toMatch(ENGLISH)
  }
}

describe('Lucky colours and numbers in Thai', () => {
  it('has Thai for every line, for a person and for each day of the week', () => {
    for (const input of people) {
      const chart = computeChart({ ...base, ...input })
      check(personLuck(chart))
      const p = gdPerson(chart, 'x')
      for (let wd = 0; wd < 7; wd++) check(dayLuck({ year: 2026, month: 12, day: 13 + wd }, wd, p))
    }
    for (let wd = 0; wd < 7; wd++) check(dayLuck({ year: 2026, month: 12, day: 13 + wd }, wd, null))
  })
})
