import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { PURPOSES } from '../purposes.ts'
import { ROKUYO } from '../../arts/ninestar/ninestar.ts'
import { BANGKOK } from '../../arts/vedic/panchang.ts'
import { gdPerson } from './person.ts'
import { findDays } from './finder.ts'
import { rokuyoSlots } from '../../arts/ninestar/goodDays.ts'
import { ART_ORDER, type ArtDay, type Place } from './types.ts'
import { EN } from './words.ts'
import { ACTIVITY_TH, TH } from './words.th.ts'

const birth = (year: number, month: number, day: number, hour: number, minute: number, gender: 'male' | 'female') =>
  computeChart({ date: { year, month, day }, time: { hour, minute }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender, useTrueSolarTime: false, ziHourRule: 'next-day' })
const PEOPLE = [gdPerson(birth(1994, 4, 15, 9, 31, 'male'), 'Po'), gdPerson(birth(1990, 1, 7, 10, 0, 'female'), 'S'), gdPerson(birth(1975, 9, 30, 22, 15, 'female'), 'T'), null]
const DELHI: Place = { name: 'New Delhi', latitude: 28.61, longitude: 77.21, timeZone: 'Asia/Kolkata' }

// Common English words that should never show in Thai text. The `use` field is left out: hourUse.ts owns it.
const ENGLISH = /\b(the|and|your|you|day|days|hour|hours|star|moon|sun|good|bad|avoid|for|with|from|before|after|noon|night|part|first|second|lucky|unlucky|undefined|NaN|null)\b/i

function texts(a: ArtDay): string[] {
  const out = [...a.reasons, ...a.warnings]
  if (a.best) out.push(a.best)
  if (a.slotsNote) out.push(a.slotsNote)
  for (const s of a.slots ?? []) out.push(s.label, ...(s.note ? [s.note] : []))
  return out
}

describe('Good days in Thai', () => {
  it('has Thai for every almanac activity a purpose asks for', () => {
    const missing = [...new Set(PURPOSES.flatMap((p) => p.terms))].filter((t) => !ACTIVITY_TH[t])
    expect(missing).toEqual([])
  })

  it('has a Thai note for every rokuyo stretch', () => {
    for (const r of ROKUYO) expect(TH.japanese.rokuyoHours[r].length).toBe(EN.japanese.rokuyoHours[r].length)
  })

  it('keeps rokuyo slot times the same in both languages', () => {
    for (const r of ROKUYO) for (const pid of ['any', 'funeral', 'prayer']) {
      const en = rokuyoSlots(r, pid)
      const th = rokuyoSlots(r, pid, 'th')
      expect(th.map((s) => [s.from, s.to, s.rating])).toEqual(en.map((s) => [s.from, s.to, s.rating]))
    }
  })

  it('writes every art in Thai, with no English left over', { timeout: 300_000 }, () => {
    let checked = 0
    PEOPLE.forEach((person, pi) => {
      PURPOSES.forEach((purpose, qi) => {
        const from = { year: 2025 + ((pi + qi) % 3), month: 1 + ((pi * 5 + qi * 7) % 12), day: 1 + ((qi * 3) % 26) }
        const opts = { purpose, from, days: 3, person, place: pi === 2 ? DELHI : BANGKOK, daytimeOnly: pi !== 1 }
        const th = findDays(ART_ORDER, { ...opts, lang: 'th' })
        const en = findDays(ART_ORDER, opts)
        th.forEach((day, di) => {
          day.arts.forEach((a, ai) => {
            const b = en[di].arts[ai]
            // Thai only changes the words, never the verdict or the times.
            expect([a.art, a.score, a.grade, a.reasons.length, a.warnings.length, !!a.best]).toEqual([b.art, b.score, b.grade, b.reasons.length, b.warnings.length, !!b.best])
            expect((a.slots ?? []).map((s) => [s.from, s.to, s.rating])).toEqual((b.slots ?? []).map((s) => [s.from, s.to, s.rating]))
            for (const t of texts(a)) {
              const where = `${a.art} ${day.iso} ${purpose.id}: ${t}`
              expect(t.trim(), where).not.toBe('')
              expect(ENGLISH.test(t), where).toBe(false)
              expect(/[฀-๿][^\s]{160,}/.test(t), where).toBe(false)
              checked++
            }
          })
        })
      })
    })
    expect(checked).toBeGreaterThan(1000)
  })
})
