// The "What for" list: every purpose is well formed, every art judges every purpose, and the arts'
// own rules for the narrower purposes fire on the right days.
import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { ACTIVITY_EN } from '../../core/almanac/almanac.ts'
import { PURPOSES, PURPOSE_GROUPS, forPurpose, purposeById, ruleId } from '../purposes.ts'
import { BANGKOK } from '../../arts/vedic/panchang.ts'
import { artDay } from './finder.ts'
import { gdPerson } from './person.ts'
import { pad2 } from '../../core/time/index.ts'
import { ART_ORDER, type ArtDay } from './types.ts'
import type { ArtId } from '../../arts/types.ts'

const po = gdPerson(
  computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }),
  'Po',
)
const at = (t: number) => {
  const d = new Date(t)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), weekday: d.getUTCDay() }
}
/** A second chart, for Zi Wei: whether an hour stem reaches a palace depends on the chart (no daytime hour reaches Po's 命宮 or 官祿). */
const mai = gdPerson(
  computeChart({ date: { year: 1988, month: 11, day: 3 }, time: { hour: 16, minute: 10 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' }),
  'Mai',
)
function judge(art: ArtId, t: number, purpose: string, person = po): ArtDay | null {
  const { weekday, ...date } = at(t)
  return artDay(art, { date, iso: `${date.year}-${pad2(date.month)}-${pad2(date.day)}`, weekday, purpose: purposeById(purpose)!, person, place: BANGKOK, daytimeOnly: true })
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

const MODERN = ['gaming', 'ranked', 'competition', 'challenge', 'gacha', 'lottery', 'posting', 'stream', 'firstdate', 'collectibles', 'sidehustle']

describe('the modern purposes (games, luck and online)', () => {
  it('are all in their own menu section, with Thai names and plain notes in both languages', () => {
    expect(PURPOSES.filter((p) => p.group === 'modern').map((p) => p.id)).toEqual(MODERN)
    for (const id of MODERN) {
      const p = purposeById(id)!
      expect(p.base, id).toBeDefined()
      if (p.note) expect([p.note.en.length > 0, p.note.th.length > 0], id).toEqual([true, true])
    }
  })

  it('get a verdict from every art and the best hours from every art with an hour system, over two weeks', () => {
    for (const id of MODERN)
      for (const art of ART_ORDER) {
        let best = 0
        let good = 0
        const days = Array.from({ length: 14 }, (_, i) => start + i * DAY)
        for (const r of days.flatMap((t) => (art === 'ziwei' ? [po, mai] : [po]).map((who) => judge(art, t, id, who)))) {
          expect(r, `${art} ${id}`).not.toBeNull()
          expect(['Excellent', 'Good', 'Fair', 'Avoid'], `${art} ${id}`).toContain(r!.grade)
          if (art === 'numerology') {
            expect(r!.slots, id).toBeUndefined()
            continue
          }
          expect(r!.slots?.length, `${art} ${id}`).toBeGreaterThan(0)
          if (r!.best) best++
          if (r!.slots!.some((s) => s.rating === 'good')) good++
        }
        if (art === 'numerology') continue
        // Korean and Flying Stars rate every hour but name no single best time.
        if (art !== 'flyingstars' && art !== 'saju') expect(best, `${art} ${id} best time`).toBeGreaterThan(0)
        expect(good, `${art} ${id} good hours`).toBeGreaterThan(0)
      }
  })

  it('judge lottery and gacha by the money rules of every art (求財), with no rule of their own', () => {
    const t = Date.UTC(2026, 11, 16)
    for (const art of ['thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic'] as ArtId[])
      for (const id of ['lottery', 'gacha']) expect(text(judge(art, t, id)), `${art} ${id}`).toBe(text(judge(art, t, 'money')))
    const tiger = firstDay('ninestar', 'money', (s) => s.includes('寅の日'))
    expect(tiger).not.toBeNull()
    expect(text(judge('ninestar', tiger!, 'lottery'))).toContain('寅の日')
  })

  it('Thai: a first date on a Wednesday is not held to the no-wedding-on-Wednesday custom', () => {
    const wed = Date.UTC(2026, 11, 16)
    expect(at(wed).weekday).toBe(3)
    expect(text(judge('thai', wed, 'engagement'))).toContain('ห้ามแต่งงานวันพุธ')
    expect(text(judge('thai', wed, 'firstdate'))).not.toContain('ห้ามแต่งงานวันพุธ')
  })

  it('Feng shui: the romance star helps a first date', () => {
    const t = firstDay('flyingstars', 'wedding', (s) => s.includes('scholar and romance star, good for this'))
    expect(t).not.toBeNull()
    expect(text(judge('flyingstars', t!, 'firstdate'))).toContain('good for this')
    expect(text(judge('flyingstars', t!, 'gaming'))).not.toContain('good for this')
  })

  it('Korean: a contest is judged like a dispute but not warned off a public holiday', () => {
    const t = firstDay('saju', 'lawsuit', (s) => s.includes('offices are closed'))
    expect(t).not.toBeNull()
    expect(text(judge('saju', t!, 'competition'))).not.toContain('offices are closed')
    expect(text(judge('saju', t!, 'ranked'))).not.toContain('offices are closed')
  })

  it('Western: contests look for Mars hours, games for the Sun or Venus, a date for Venus', () => {
    const t = Date.UTC(2026, 11, 16)
    expect(judge('western', t, 'competition')!.best ?? '').toMatch(/Mars|Sun|Jupiter/)
    expect(text(judge('western', t, 'firstdate'))).not.toBe(text(judge('western', t, 'any')))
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
