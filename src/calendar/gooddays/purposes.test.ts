// The "What for" list: every purpose is well formed, every art judges every purpose, and the arts'
// own rules for the narrower purposes fire on the right days.
import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart'
import { ACTIVITY_EN } from '../almanac'
import { PURPOSES, PURPOSE_GROUPS, forPurpose, purposeById, ruleId } from '../purposes'
import { BANGKOK } from '../../systems/vedic/panchang'
import { artDay } from './finder'
import { gdPerson } from './person'
import { pad2 } from '../../core/time'
import { ART_ORDER, type ArtDay, type ArtId } from './types'

const po = gdPerson(
  computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }),
  'Po',
)
const at = (t: number) => {
  const d = new Date(t)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay() }
}
function judge(art: ArtId, t: number, purpose: string): ArtDay | null {
  const { weekday, ...date } = at(t)
  return artDay(art, { date, iso: `${date.year}-${pad2(date.month)}-${pad2(date.day)}`, weekday, purpose: purposeById(purpose)!, person: po, place: BANGKOK, daytimeOnly: true })
}
const text = (r: ArtDay | null) => (r ? [...r.reasons, ...r.warnings].join(' | ') : '')
const DAY = 86_400_000
const start = Date.UTC(2026, 11, 1)
/** The first of the next 90 days on which `test` holds for the purpose, as a timestamp. */
const firstDay = (art: ArtId, purpose: string, test: (s: string) => boolean) => {
  for (let i = 0; i < 90; i++) if (test(text(judge(art, start + i * DAY, purpose)))) return start + i * DAY
  return null
}

describe('the purpose list', () => {
  it('has unique ids, known groups and every group used', () => {
    const ids = PURPOSES.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    const groups = new Set(PURPOSE_GROUPS.map((g) => g.id))
    for (const p of PURPOSES) expect(groups.has(p.group)).toBe(true)
    for (const g of groups) expect(PURPOSES.some((p) => p.group === g)).toBe(true)
    expect(PURPOSES.length).toBeGreaterThanOrEqual(90)
  })

  it('keeps every purpose id saved before the list grew', () => {
    const old = ['any', 'wedding', 'engagement', 'business', 'contract', 'money', 'move', 'property', 'renovation', 'travel', 'job', 'interview', 'launch', 'study', 'medical', 'bed', 'haircut', 'prayer', 'planting', 'pets', 'lawsuit', 'funeral']
    for (const id of old) expect(purposeById(id)?.base, id).toBeUndefined()
  })

  it('points each base at a purpose that has no base of its own', () => {
    for (const p of PURPOSES.filter((x) => x.base)) {
      const b = purposeById(p.base!)
      expect(b, p.id).toBeDefined()
      expect(b!.base, p.id).toBeUndefined()
    }
  })

  it('uses only almanac terms the almanac knows', () => {
    for (const p of PURPOSES) for (const t of p.terms) expect(ACTIVITY_EN[t], `${p.id} ${t}`).toBeDefined()
  })

  it('looks up an art table by own id, then base, then any', () => {
    const table = { any: 0, travel: 1, boat: 2 }
    expect(forPurpose(table, purposeById('boat')!)).toBe(2)
    expect(forPurpose(table, purposeById('flight')!)).toBe(1)
    expect(forPurpose(table, purposeById('gold')!)).toBe(0)
    expect(ruleId(purposeById('flight')!)).toBe('travel')
  })
})

describe('every art judges every purpose', () => {
  it('gives a verdict from each art for each purpose on 16 December 2026', () => {
    const t = Date.UTC(2026, 11, 16)
    for (const p of PURPOSES)
      for (const art of ART_ORDER) {
        const r = judge(art, t, p.id)
        expect(r, `${art} ${p.id}`).not.toBeNull()
        expect(['Excellent', 'Good', 'Fair', 'Avoid'], `${art} ${p.id}`).toContain(r!.grade)
      }
  })
})

describe('own rules for the narrower purposes', () => {
  it('Vedic: a Tuesday is poor for taking a loan and good for repaying one', () => {
    const tue = Date.UTC(2026, 11, 15)
    expect(at(tue).weekday).toBe(2)
    expect(text(judge('vedic', tue, 'loan'))).toContain('loan taken on a Tuesday')
    expect(text(judge('vedic', tue, 'repay'))).toContain('debt repaid on a Tuesday')
    expect(text(judge('vedic', tue + DAY, 'loan'))).not.toContain('Mangalvar')
  })

  it('Japanese: a one-grain day warns against borrowing but helps receiving money', () => {
    const t = firstDay('ninestar', 'money', (s) => s.includes('一粒万倍日'))
    expect(t).not.toBeNull()
    expect(text(judge('ninestar', t!, 'loan'))).toContain('borrowing is avoided')
    expect(text(judge('ninestar', t!, 'collect'))).toContain('what starts today multiplies')
  })

  it('Korean: the breaking day (破) blocks most things but is good for demolition', () => {
    const t = firstDay('saju', 'any', (s) => s.includes('breaking day'))
    expect(t).not.toBeNull()
    expect(judge('saju', t!, 'renovation')!.grade).toBe('Avoid')
    expect(text(judge('saju', t!, 'demolition'))).toContain('good for demolition')
  })

  it('Thai: ดิถีอัคนิโรธ warns the undertakings it names and not their neighbours', () => {
    const t = firstDay('thai', 'car', (s) => s.includes('ออกรถ'))
    expect(t).not.toBeNull()
    expect(text(judge('thai', t!, 'property'))).not.toContain('ออกรถ')
    const water = firstDay('thai', 'boat', (s) => s.includes('เดินทางทางน้ำ'))
    expect(water).not.toBeNull()
    expect(text(judge('thai', water!, 'flight'))).not.toContain('เดินทางทางน้ำ')
  })

  it('Western: a flight is judged by the travel rules', () => {
    const t = Date.UTC(2026, 11, 16)
    expect(text(judge('western', t, 'flight'))).toBe(text(judge('western', t, 'travel')))
  })
})
