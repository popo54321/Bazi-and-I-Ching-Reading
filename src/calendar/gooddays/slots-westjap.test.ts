// Time slots for the Western planetary hours, the Japanese 六曜 times of day, and numerology (none).
import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { PURPOSES } from '../purposes.ts'
import { BANGKOK } from '../../arts/vedic/panchang.ts'
import { artDay, findDays } from './finder.ts'
import { gdPerson, type GdPerson } from './person.ts'
import { pad2 } from '../../core/time/index.ts'
import { type ArtDay, type Place, type TimeSlot } from './types.ts'
import type { ArtId } from '../../arts/types.ts'

const po = gdPerson(
  computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }),
  'Po',
)
const LONDON: Place = { name: 'London', latitude: 51.5, longitude: -0.12, timeZone: 'Europe/London' }

function day(art: ArtId, iso: string, purpose: string, person: GdPerson | null = po, place: Place = BANGKOK, daytimeOnly = true): ArtDay {
  const [y, m, d] = iso.split('-').map(Number)
  const r = artDay(art, { date: { year: y, month: m, day: d }, iso: `${y}-${pad2(m)}-${pad2(d)}`, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay(), purpose: PURPOSES.find((p) => p.id === purpose)!, person, place, daytimeOnly })
  if (!r) throw new Error(`${art} gave no verdict for ${iso}`)
  return r
}
const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5))
const at = (slots: TimeSlot[], minute: number) => slots.find((s) => s.from <= minute && minute < s.to)!

/** Slots run 00:00 to 24:00 in order, with no gaps or overlaps, and every one has a label. */
function wellFormed(r: ArtDay): TimeSlot[] {
  const s = r.slots!
  expect(s.length).toBeGreaterThan(0)
  expect(s[0].from).toBe(0)
  expect(s[s.length - 1].to).toBe(1440)
  for (let i = 0; i < s.length; i++) {
    expect(s[i].to).toBeGreaterThan(s[i].from)
    if (i) expect(s[i].from).toBe(s[i - 1].to)
    expect(s[i].label.trim()).not.toBe('')
    expect(['good', 'fair', 'poor']).toContain(s[i].rating)
  }
  expect(r.slotsNote).toBeTruthy()
  return s
}

describe('Western planetary hours', () => {
  const cases: [string, string][] = [
    ['2026-12-20', 'contract'],
    ['2026-12-17', 'wedding'],
    ['2027-01-06', 'move'],
    ['2026-12-11', 'contract'],
    ['2027-03-28', 'business'],
  ]
  for (const [iso, purpose] of cases)
    for (const person of [po, null])
      it(`${iso} ${purpose} ${person ? 'for Po' : 'without a person'}: whole day, best hour good`, () => {
        for (const daytime of [true, false]) {
          const r = day('western', iso, purpose, person, BANGKOK, daytime)
          const s = wellFormed(r)
          expect(s.length).toBeGreaterThanOrEqual(24)
          if (r.best) {
            const [a, b] = r.best.match(/\d\d:\d\d/g)!.map(toMin)
            for (let m = a; m < b; m++) expect(at(s, m).rating).toBe('good')
            expect(at(s, a).label).toContain(r.best.match(/hour of (\w+)/)![1])
          }
        }
      })

  it('runs the hours in Chaldean order, Sunday from the Sun at sunrise, Saturday’s night before it', () => {
    // Sunday 20 Dec 2026: the first day hour is the Sun's; the night before belongs to Saturday,
    // whose last night hour is Mars (Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon, repeating).
    const s = day('western', '2026-12-20', 'contract').slots!
    const first = s.findIndex((x) => x.label.includes('day hour 1)'))
    expect(s[first].label).toBe('Hour of Sun (day hour 1)')
    expect(s[first - 1].label).toBe('Hour of Mars (night hour 12 of Saturday)')
    expect(s[0].label).toMatch(/of Saturday, from before midnight\)$/)
    expect(s[s.length - 1].label).toMatch(/on past midnight\)$/)
    const order = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon']
    const rulers = s.map((x) => x.label.match(/^Hour of (\w+) \((.+?)[,)]/)!).filter((m, i, a) => !i || m[2] !== a[i - 1][2]).map((m) => m[1])
    for (let i = 1; i < rulers.length; i++) expect(order.indexOf(rulers[i])).toBe((order.indexOf(rulers[i - 1]) + 1) % 7)
    // Mercury suits contracts; Mars and Saturn are poor.
    expect(s[first + 2]).toMatchObject({ label: 'Hour of Mercury (day hour 3)', rating: 'good' })
    expect(s.filter((x) => /^Hour of (Mars|Saturn)/.test(x.label)).every((x) => x.rating === 'poor')).toBe(true)
  })

  it('starts the day hours at sunrise and the night hours at sunset (timeanddate.com, Bangkok 20 Nov 2025: 06:19 and 17:46)', () => {
    const s = day('western', '2025-11-20', 'any', null).slots!
    expect(Math.abs(s.find((x) => x.label.includes('(day hour 1)'))!.from - toMin('06:19'))).toBeLessThanOrEqual(2)
    expect(Math.abs(s.find((x) => x.label.includes('(night hour 1)'))!.from - toMin('17:46'))).toBeLessThanOrEqual(2)
  })

  it('rates 11 Dec 2026 poor for a contract from 02:12 on, when the Moon goes void of course (Cafe Astrology: 10 Dec 14:12 ET)', () => {
    // cafeastrology.com: void 10 Dec 2026 14:12 ET (19:12 UTC, 02:12 in Bangkok on the 11th) to 12 Dec 11:05 ET.
    const s = day('western', '2026-12-11', 'contract', null).slots!
    const late = s.filter((x) => x.from >= toMin('02:12'))
    expect(Math.abs(late[0].from - toMin('02:12'))).toBeLessThanOrEqual(3)
    expect(late.every((x) => x.rating === 'poor' && /void of course/.test(x.note!))).toBe(true)
    // Before it, a Mercury hour still suits a contract.
    expect(s.find((x) => x.to <= toMin('02:12') && x.label.startsWith('Hour of Mercury'))?.rating).toBe('good')
  })

  it('covers a day when the clocks change (London, 25 Oct 2026, 25 hours)', () => {
    const s = wellFormed(day('western', '2026-10-25', 'any', null, LONDON))
    expect(s.filter((x) => x.label.includes('day hour')).length).toBe(12)
  })
})

describe('Japanese 六曜 times of day', () => {
  // NDL 日本の暦: 先勝 午前は吉、午後は凶; 友引 朝夕は吉、正午は凶; 先負 午前は凶、午後は吉; 仏滅 万事凶; 大安 万事大吉; 赤口 正午は吉、朝夕は凶.
  // December 2026: 大安 15, 赤口 16, 先勝 17, 友引 18, 先負 19, 仏滅 20.
  it('gives every day whole, well-formed 刻 slots', () => {
    for (let d = 15; d <= 26; d++)
      for (const person of [po, null]) for (const p of ['contract', 'wedding', 'funeral']) wellFormed(day('ninestar', `2026-12-${d}`, p, person))
  })
  it('赤口 (16 Dec 2026) is good only at the 午の刻, 11:00–13:00, the best time it names', () => {
    const r = day('ninestar', '2026-12-16', 'business')
    expect(r.best).toContain('11:00–13:00')
    const s = r.slots!
    expect(at(s, 11 * 60)).toMatchObject({ from: 660, to: 780, rating: 'good', label: '午の刻 (Horse hour)' })
    expect(s.filter((x) => x.rating === 'good')).toHaveLength(1)
    expect(s.filter((x) => x.rating !== 'good').every((x) => x.rating === 'poor')).toBe(true)
  })
  it('先勝 (17 Dec 2026) is good in the morning and poor in the afternoon', () => {
    const s = day('ninestar', '2026-12-17', 'contract').slots!
    expect(at(s, 9 * 60).rating).toBe('good')
    expect(at(s, 11 * 60 + 30)).toMatchObject({ rating: 'good', label: '午の刻 (Horse hour), first part' })
    expect(at(s, 15 * 60).rating).toBe('poor')
  })
  it('友引 (18 Dec 2026): poor at noon, good morning and evening, never a funeral', () => {
    const s = day('ninestar', '2026-12-18', 'wedding').slots!
    expect(at(s, 12 * 60).rating).toBe('poor')
    expect(at(s, 8 * 60).rating).toBe('good')
    expect(at(s, 18 * 60).rating).toBe('good')
    expect(day('ninestar', '2026-12-18', 'funeral').slots!.every((x) => x.rating === 'poor')).toBe(true)
  })
  it('先負 (19 Dec 2026) is poor in the morning, good from 14:00 as its best time says', () => {
    const r = day('ninestar', '2026-12-19', 'contract')
    expect(r.best).toContain('from 14:00')
    expect(at(r.slots!, 9 * 60).rating).toBe('poor')
    for (const h of [14, 16, 20]) expect(at(r.slots!, h * 60).rating).toBe('good')
  })
  it('仏滅 (20 Dec 2026) is poor all day, but no bar to a funeral; 大安 (15 Dec) is good all day', () => {
    expect(day('ninestar', '2026-12-20', 'contract').slots!.every((x) => x.rating === 'poor')).toBe(true)
    expect(day('ninestar', '2026-12-20', 'funeral').slots!.every((x) => x.rating === 'fair')).toBe(true)
    expect(day('ninestar', '2026-12-15', 'wedding').slots!.every((x) => x.rating === 'good')).toBe(true)
  })
  it('splits the 子の刻 at midnight', () => {
    const s = day('ninestar', '2026-12-17', 'any', null).slots!
    expect(s[0]).toMatchObject({ from: 0, to: 60, label: '子の刻 (Rat hour), from 23:00 the night before' })
    expect(s[s.length - 1]).toMatchObject({ from: 1380, to: 1440, label: '子の刻 (Rat hour), on to 01:00' })
  })
})

describe('Numerology', () => {
  it('has no hours, and says so', () => {
    for (const person of [po, null]) {
      const r = day('numerology', '2026-12-20', 'contract', person)
      expect(r.slots).toBeUndefined()
      expect(r.slotsNote).toMatch(/whole days, not hours/)
    }
  })
})

describe('speed', () => {
  it('finds 120 days for each art well under a second', () => {
    const purpose = PURPOSES.find((p) => p.id === 'contract')!
    for (const art of ['western', 'ninestar', 'numerology'] as ArtId[]) {
      const t0 = performance.now()
      const days = findDays([art], { purpose, from: { year: 2027, month: 6, day: 1 }, days: 120, person: po, place: BANGKOK })
      const ms = performance.now() - t0
      expect(days).toHaveLength(120)
      expect(ms).toBeLessThan(800)
    }
  })
})
