// Time slots of the Thai (ยามอัฐกาล) and Hindu (choghadiya) arts: whole-day coverage, the best time on
// a good slot, and the classical timings checked against published tables.
import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { PURPOSES } from '../purposes.ts'
import { BANGKOK } from '../../arts/vedic/panchang.ts'
import { gdPerson, type GdPerson } from './person.ts'
import { artDay, findDays } from './finder.ts'
import { pad2 } from '../../core/time/index.ts'
import { type ArtDay, type Place, type TimeSlot } from './types.ts'
import type { ArtId } from '../../arts/types.ts'

const birth = (year: number, month: number, day: number, hour: number, minute: number, gender: 'male' | 'female') =>
  computeChart({ date: { year, month, day }, time: { hour, minute }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender, useTrueSolarTime: false, ziHourRule: 'next-day' })
const po = gdPerson(birth(1994, 4, 15, 9, 31, 'male'), 'Po') // a Friday birth
const sundayBorn = gdPerson(birth(1990, 1, 7, 10, 0, 'female'), 'Sunday')
const DELHI: Place = { name: 'New Delhi', latitude: 28.61, longitude: 77.21, timeZone: 'Asia/Kolkata' }

function day(art: ArtId, iso: string, purpose: string, person: GdPerson | null = po, place: Place = BANGKOK, daytimeOnly = true): ArtDay {
  const [y, m, d] = iso.split('-').map(Number)
  const r = artDay(art, { date: { year: y, month: m, day: d }, iso: `${y}-${pad2(m)}-${pad2(d)}`, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), purpose: PURPOSES.find((p) => p.id === purpose)!, person, place, daytimeOnly })
  if (!r) throw new Error(`${art} gave no verdict for ${iso}`)
  return r
}
const min = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))
const slotAt = (slots: TimeSlot[], m: number) => slots.find((s) => s.from <= m && m < s.to)!

function wellFormed(r: ArtDay) {
  const s = r.slots!
  expect(s.length).toBeGreaterThan(8)
  expect(r.slotsNote).toBeTruthy()
  expect(s[0].from).toBe(0)
  expect(s[s.length - 1].to).toBe(1440)
  for (let i = 0; i < s.length; i++) {
    expect(s[i].to).toBeGreaterThan(s[i].from)
    expect(s[i].label.trim()).not.toBe('')
    expect(['good', 'fair', 'poor']).toContain(s[i].rating)
    if (i) expect(s[i].from).toBe(s[i - 1].to)
  }
}
/** Every slot the best window touches is rated good. */
function bestOnGood(r: ArtDay) {
  if (!r.best) return
  const [a, b] = r.best.slice(0, 11).split('–').map(min)
  const over = r.slots!.filter((s) => s.to > a && s.from < b)
  expect(over.length).toBeGreaterThan(0)
  for (const s of over) expect(s.rating, `${r.art} ${r.best} vs ${s.label}`).toBe('good')
}

const DATES = ['2026-12-20', '2026-12-25', '2027-01-06', '2027-03-15', '2026-06-01']
const PURPOSES_TRIED = ['contract', 'wedding', 'travel', 'move', 'funeral', 'any']

describe.each(['thai', 'vedic'] as ArtId[])('%s slots', (art) => {
  it('cover the whole day in order and put the best time on good slots, with and without a person', () => {
    for (const iso of DATES)
      for (const purpose of PURPOSES_TRIED)
        for (const person of [po, null])
          for (const daytimeOnly of [true, false]) {
            const r = day(art, iso, purpose, person, BANGKOK, daytimeOnly)
            wellFormed(r)
            bestOnGood(r)
          }
    wellFormed(day(art, '2026-03-02', 'business', po, DELHI))
  })
  it('stay quick over 120 days', () => {
    const purpose = PURPOSES.find((p) => p.id === 'contract')!
    const t0 = performance.now()
    const days = findDays([art], { purpose, from: { year: 2027, month: 2, day: 1 }, days: 120, person: po, place: BANGKOK })
    expect(days.every((d) => d.arts[0].slots?.length)).toBe(true)
    expect(performance.now() - t0).toBeLessThan(1000)
  })
})

describe('Thai ยามอัฐกาล', () => {
  it('runs Sunday 20 Dec 2026 from Saturday night’s watches 5–8, then the Sunday day and night watches', () => {
    // Day watches of a Sunday: อาทิตย์ ศุกร์ พุธ จันทร์ เสาร์ พฤหัสบดี อังคาร อาทิตย์; night: อาทิตย์ พฤหัสบดี จันทร์ ศุกร์ …
    // Saturday night runs เสาร์ พุธ อาทิตย์ พฤหัสบดี จันทร์ ศุกร์ อังคาร เสาร์, so its watches 5–8 are จันทร์ ศุกร์ อังคาร เสาร์.
    const s = day('thai', '2026-12-20', 'contract').slots!
    expect(s.map((x) => x.from)).toEqual([0, 90, 180, 270, 360, 450, 540, 630, 720, 810, 900, 990, 1080, 1170, 1260, 1350])
    expect(s[0].label).toMatch(/Night watch 5 \(จันทร์ Moon\), Saturday's night/)
    expect(s[3].label).toMatch(/Night watch 8 \(เสาร์ Saturn\)/)
    expect(s.slice(4, 12).map((x) => x.label.match(/\((\S+)/)![1])).toEqual(['อาทิตย์', 'ศุกร์', 'พุธ', 'จันทร์', 'เสาร์', 'พฤหัสบดี', 'อังคาร', 'อาทิตย์'])
    expect(s.slice(12).map((x) => x.label.match(/\((\S+)/)![1])).toEqual(['อาทิตย์', 'พฤหัสบดี', 'จันทร์', 'ศุกร์'])
  })
  it('rates the person’s กาลกิณี planet poor: Venus watches for a Sunday-born person', () => {
    const s = day('thai', '2026-12-20', 'contract', sundayBorn).slots!
    const venus = s.filter((x) => x.label.includes('ศุกร์ Venus'))
    expect(venus.length).toBeGreaterThan(0)
    for (const v of venus) expect(v.rating).toBe('poor')
    expect(venus[0].note).toContain('กาลกิณี')
  })
  it('names a best watch that is rated good', () => {
    const r = day('thai', '2026-12-20', 'contract')
    expect(r.best).toMatch(/^10:30–12:00 \(day watch 4/)
    expect(slotAt(r.slots!, 630).rating).toBe('good')
  })
})

describe('Hindu choghadiya', () => {
  it('matches the published choghadiya for Bangkok on Monday 25 May 2026', () => {
    // shreekundli.com/choghadiya/bangkok/25-05-2026: sunrise 05:50, sunset 18:40; day Amrit 05:50, Kaal 07:26, Shubh 09:02,
    // Rog 10:39, Udveg 12:15, Char 13:51, Labh 15:27, Amrit 17:04; night Char 18:40, Rog 20:04, Kaal 21:27, Labh 22:51–00:15.
    // Rahu Kalam on Monday is the 2nd eighth of daylight, Yamaganda the 4th, Gulika the 6th.
    const s = day('vedic', '2026-05-25', 'contract', null).slots!
    const near = (label: RegExp, from: string, to: string, rating: TimeSlot['rating']) => {
      const x = s.find((y) => label.test(y.label) && Math.abs(y.from - min(from)) <= 2)
      expect(x, `${label} at ${from}`).toBeTruthy()
      expect(Math.abs(x!.to - (to === '24:00' ? 1440 : min(to)))).toBeLessThanOrEqual(2)
      expect(x!.rating).toBe(rating)
    }
    near(/^Amrit choghadiya/, '05:50', '07:26', 'good')
    near(/^Rahu Kalam$/, '07:26', '09:02', 'poor')
    near(/^Shubh choghadiya/, '09:02', '10:39', 'good')
    near(/^Yamaganda$/, '10:39', '12:15', 'poor')
    near(/^Gulika Kalam$/, '13:51', '15:27', 'poor')
    near(/^Labh choghadiya/, '15:27', '17:04', 'good')
    near(/^Amrit choghadiya/, '17:04', '18:40', 'good')
    near(/^Chal choghadiya \(moving\), night/, '18:40', '20:04', 'fair')
    near(/^Rog choghadiya \(illness\), night/, '20:04', '21:27', 'poor')
    near(/^Kaal choghadiya/, '21:27', '22:51', 'poor')
    near(/^Labh choghadiya/, '22:51', '24:00', 'good')
    // Abhijit muhurta (noon ± 1/30 of daylight) is good where Yamaganda does not cover it.
    expect(s.some((x) => x.label === 'Abhijit muhurta' && x.rating === 'good' && Math.abs(x.from - min('12:15')) <= 2)).toBe(true)
    // The next day opens with the end of Monday night's Labh, then Udveg 00:15.
    const t = day('vedic', '2026-05-26', 'contract', null).slots!
    expect(t[0].label).toBe("Labh choghadiya (gain), Monday's night")
    expect(Math.abs(t[0].to - 15)).toBeLessThanOrEqual(2)
    expect(t[1].label).toMatch(/^Udveg choghadiya \(anxiety\), Monday's night/)
  })
  it('marks Bhadra from 17:56 IST on 2 Mar 2026 poor and keeps the best window before it', () => {
    // goodreturns.in: Bhadra 2 Mar 17:55 – 3 Mar 05:28 IST (the case gooddays.test checks).
    const r = day('vedic', '2026-03-02', 'business', po, DELHI)
    const v = slotAt(r.slots!, min('18:30'))
    expect(v.label).toContain('Vishti (Bhadra)')
    expect(v.rating).toBe('poor')
    expect(Math.abs(v.from - min('17:56'))).toBeLessThanOrEqual(1)
    // It runs on to 05:28 the next morning.
    const next = day('vedic', '2026-03-03', 'business', po, DELHI).slots!
    expect(next[0].label).toContain('Vishti (Bhadra)')
    expect(Math.abs(next[0].to - min('05:28'))).toBeLessThanOrEqual(2)
  })
  it('does not use Abhijit on a Wednesday', () => {
    expect(day('vedic', '2026-12-23', 'contract').slots!.some((x) => x.label === 'Abhijit muhurta')).toBe(false)
  })
})
