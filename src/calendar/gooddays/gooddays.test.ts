// Good days finder: one checked case per art, each against a published source, plus the combiner.
import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { PURPOSES } from '../purposes.ts'
import { gdPerson, type GdPerson } from './person.ts'
import { artDay, combine, findDays, rankDays } from './finder.ts'
import { BANGKOK } from '../../arts/vedic/panchang.ts'
import { pad2 } from '../../core/time/index.ts'
import { ART_ORDER, type ArtDay, type Place } from './types.ts'
import { isRetrograde, vocPeriods } from '../../arts/western/goodDays.ts'
import type { ArtId } from '../../arts/types.ts'

const birth = (year: number, month: number, day: number, hour: number, minute: number, gender: 'male' | 'female') =>
  computeChart({
    date: { year, month, day },
    time: { hour, minute },
    timeZone: 'Asia/Bangkok',
    longitude: 100.5,
    latitude: 13.75,
    gender,
    useTrueSolarTime: false,
    ziHourRule: 'next-day',
  })
// Po: 15 April 1994, 09:31 Bangkok, a Friday.
const po = gdPerson(birth(1994, 4, 15, 9, 31, 'male'), 'Po')
// A Sunday-born person: 7 January 1990 was a Sunday.
const sundayBorn = gdPerson(birth(1990, 1, 7, 10, 0, 'female'), 'Sunday')
const DELHI: Place = { name: 'New Delhi', latitude: 28.61, longitude: 77.21, timeZone: 'Asia/Kolkata' }

function day(art: ArtId, iso: string, purpose: string, person: GdPerson | null = po, place: Place = BANGKOK): ArtDay {
  const [y, m, d] = iso.split('-').map(Number)
  const r = artDay(art, {
    date: { year: y, month: m, day: d },
    iso: `${y}-${pad2(m)}-${pad2(d)}`,
    weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay(),
    purpose: PURPOSES.find((p) => p.id === purpose)!,
    person,
    place,
    daytimeOnly: true,
  })
  if (!r) throw new Error(`${art} gave no verdict for ${iso}`)
  return r
}
const text = (r: ArtDay) => [...r.reasons, ...r.warnings].join(' | ')

describe('Chinese', () => {
  it('keeps the almanac finder: 27 Dec 2026 (乙亥) lists moving as suitable, best at 午 hour', () => {
    // The almanac's 宜 list (lunar-typescript, the same data the Chinese calendar tab shows) has 移徙 and 入宅 for 乙亥 27 Dec 2026.
    const r = day('bazi', '2026-12-27', 'move')
    expect(text(r)).toContain('乙亥')
    expect(text(r)).toContain('Moving house')
    expect(r.best).toMatch(/^11:00–13:00/)
    expect(r.almanac?.yi).toContain('移徙')
  })
})

describe('Thai', () => {
  // กาลโยค 2569 (from 16 April 2026): ธงชัย Monday, อธิบดี Saturday (ennxo.com/horoscope/thai-auspicious-days-2026),
  // อุบาทว์ Sunday, โลกาวินาศ Monday (ennxo.com/horoscope/thai-inauspicious-days-2026).
  it('blocks a wedding on วันอุบาทว์ (Sunday 27 Dec 2026)', () => {
    const r = day('thai', '2026-12-27', 'wedding')
    expect(r.grade).toBe('Avoid')
    expect(text(r)).toContain('วันอุบาทว์')
  })
  it('blocks a business start on วันโลกาวินาศ (Monday 21 Dec 2026), though it is also วันธงชัย', () => {
    const r = day('thai', '2026-12-21', 'business')
    expect(r.grade).toBe('Avoid')
    expect(text(r)).toContain('วันโลกาวินาศ')
    expect(text(r)).toContain('วันธงชัย')
  })
  it('blocks Friday for a Sunday-born person (ทักษา: Venus is กาลกิณี for Sunday)', () => {
    // ทักษา wheel for a Sunday birth: บริวาร อาทิตย์ … กาลกิณี ศุกร์ (Friday), the eighth place counted from the birth planet.
    expect(sundayBorn.thaiPlanet).toBe(1)
    const r = day('thai', '2026-12-25', 'business', sundayBorn)
    expect(r.grade).toBe('Avoid')
    expect(text(r)).toContain('วันกาลกิณี')
    // Po, born on a Friday, is not blocked on that Friday.
    expect(text(day('thai', '2026-12-25', 'business'))).not.toContain('วันกาลกิณี')
  })
  it('gives a ยามอัฐกาล best watch', () => {
    expect(day('thai', '2026-12-27', 'wedding').best).toMatch(/day watch/)
  })
})

describe('Western', () => {
  it('finds the Moon void of course as Cafe Astrology lists it (10–12 Dec 2026)', () => {
    // cafeastrology.com/void-of-course-moon-times.html: 10 Dec 2026 14:12 ET to 12 Dec 11:05 ET (19:12–16:05 UTC).
    const v = vocPeriods(Date.UTC(2026, 11, 10), Date.UTC(2026, 11, 13)).find((p) => p.from > Date.UTC(2026, 11, 10, 12))!
    expect(Math.abs(v.from - Date.UTC(2026, 11, 10, 19, 12)) / 60_000).toBeLessThan(3)
    expect(Math.abs(v.to - Date.UTC(2026, 11, 12, 16, 5)) / 60_000).toBeLessThan(3)
    const r = day('western', '2026-12-11', 'contract', null)
    expect(text(r)).toContain('void of course all through')
    expect(r.best).toBeUndefined()
  })
  it('marks Mercury retrograde 9 Feb – 3 Mar 2027 and warns against signing', () => {
    // almanac.com/content/mercury-retrograde-dates: 9 Feb – 3 Mar 2027.
    expect(isRetrograde('Mercury', Date.UTC(2027, 1, 20))).toBe(true)
    expect(isRetrograde('Mercury', Date.UTC(2027, 2, 10))).toBe(false)
    const r = day('western', '2027-02-20', 'contract', null)
    expect(r.grade).toBe('Avoid')
    expect(text(r)).toContain('Mercury is retrograde')
    expect(text(r)).toContain('lunar eclipse') // the penumbral lunar eclipse of 20 Feb 2027
  })
})

describe('Japanese', () => {
  // December 2026 六曜 and 選日, as already checked in ninestar.test: 大安 15 Dec, 天赦日 16 Dec, 不成就日 13 Dec.
  it('rates 大安 + 一粒万倍日 (15 Dec 2026) excellent for a wedding', () => {
    const r = day('ninestar', '2026-12-15', 'wedding')
    expect(r.grade).toBe('Excellent')
    expect(text(r)).toContain('大安')
    expect(r.best).toContain('any time')
  })
  it('rates 天赦日 (16 Dec 2026) highly and limits 赤口 to noon', () => {
    const r = day('ninestar', '2026-12-16', 'business')
    expect(text(r)).toContain('天赦日')
    expect(r.best).toContain('11:00–13:00')
  })
  it('blocks a business start on 不成就日 (13 Dec 2026)', () => {
    const r = day('ninestar', '2026-12-13', 'business')
    expect(r.grade).toBe('Avoid')
    expect(text(r)).toContain('不成就日')
  })
})

describe('Korean', () => {
  it('finds 손 없는 날 on 6 Jan 2027 (lunar 11/29) but not on 8 Jan (lunar 12/1)', () => {
    // dallyeok.com/sonday/2027/1/: 6, 7, 16, 17, 26, 27 January 2027.
    const good = day('saju', '2027-01-06', 'move')
    expect(text(good)).toContain('손 없는 날')
    expect(good.grade).toBe('Excellent')
    const plain = day('saju', '2027-01-08', 'move')
    expect(text(plain)).toContain('Not a 손 없는 날')
    expect(text(plain)).toContain('east')
  })
})

describe('Numerology', () => {
  it('gives Po Personal Day 6 on 2 Jan 2027, the moving number', () => {
    // Pythagorean method (Decoz): Personal Year = 4 + 1+5 + 2+0+2+7 → 3; Personal Month (Jan) = 3 + 1 = 4; Personal Day = 4 + 2 = 6.
    const r = day('numerology', '2027-01-02', 'move')
    expect(text(r)).toContain('Personal Day 6')
    expect(r.grade).toBe('Excellent')
    expect(text(day('numerology', '2027-01-01', 'move'))).toContain('Personal Day 5')
  })
})

describe('Flying Stars', () => {
  it('blocks moving on the 歲破日 甲子 16 Dec 2026 (子 clashes the 丙午 year), day star 一白', () => {
    // 歲破: the day branch opposite the year branch; 2026 is 丙午, so 子 days. Day star by the 玄空 day-star rule the Flying Stars calendar already uses (陰遁 after the summer solstice).
    const r = day('flyingstars', '2026-12-16', 'move')
    expect(r.grade).toBe('Avoid')
    expect(text(r)).toContain('歲破日')
    expect(text(r)).toContain('一白')
    expect(text(r)).toContain('五黃')
  })
})

describe('Zi Wei', () => {
  it('blocks a wedding when the day stem puts 化忌 on Po’s 夫妻 palace', () => {
    // 四化 table (全書): 壬 → 武曲 化忌, 己 → 文曲 化忌. Po's 夫妻 palace holds 武曲 and 文曲.
    for (const iso of ['2026-12-21', '2026-12-24']) {
      const r = day('ziwei', iso, 'wedding')
      expect(r.grade).toBe('Avoid')
      expect(text(r)).toContain('化忌 (obstacle) in your 夫妻')
    }
    expect(day('ziwei', '2026-12-23', 'wedding').grade).toBe('Good') // 流日 in 夫妻 itself, with 化科
  })
  it('needs a birth time', () => {
    const noTime = gdPerson(computeChart({ date: { year: 1994, month: 4, day: 15 }, time: null, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }))
    expect(noTime.ziwei ?? null).toBeNull()
  })
})

describe('Vedic', () => {
  it('finds Bhadra (Vishti) from 17:56 IST on 2 Mar 2026 and keeps the best window clear of it and of Rahu Kalam', () => {
    // goodreturns.in (Holika Dahan 2026): Bhadra 2 Mar 17:55 – 3 Mar 05:28 IST. Rahu Kalam on Monday is the 2nd eighth of daylight.
    const r = day('vedic', '2026-03-02', 'business', po, DELHI)
    const v = r.warnings.find((w) => w.startsWith('Vishti'))!
    expect(v).toMatch(/17:5[5-7]/)
    expect(r.best).toMatch(/–17:5[5-7], clear of Rahu Kalam 08:1\d–09:3\d and Bhadra/)
    expect(text(r)).toContain('Rikta') // Shukla Chaturdashi
  })
  it('blocks a start on Naidhana tara', () => {
    // Po's birth star is Rohini (4); Ashwini (1) is the 25th from it, 25 mod 9 = 7, Naidhana.
    const r = day('vedic', '2026-12-20', 'business')
    expect(r.grade).toBe('Avoid')
    expect(text(r)).toContain('Naidhana')
  })
})

describe('combining the arts', () => {
  const a = (art: ArtId, grade: ArtDay['grade']): ArtDay => ({ art, grade, score: 0, reasons: [], warnings: [] })
  it('combines the arts by tradition: four traditions, each an average of its arts', () => {
    const by = (g: Partial<Record<ArtId, ArtDay['grade']>>, rest: ArtDay['grade'] = 'Fair') => combine(ART_ORDER.map((id) => a(id, g[id] ?? rest)))
    // Every art Good: 1 on average, Very good (0.5 or more).
    expect(by({}, 'Good')).toMatchObject({ grade: 'Excellent', agree: 9, against: 0 })
    // One Chinese art Good, the rest Fair: Chinese 0.25; the other traditions say "neither" and are left out.
    expect(by({ bazi: 'Good' }).grade).toBe('Good')
    // Every art Fair: no tradition has a view either way, Mixed.
    expect(by({}).grade).toBe('Fair')
    // Chinese say yes (+1), Western say no (−1), the rest neither: a split, ranked as Fair but above Mixed.
    const split = by({ bazi: 'Good', ziwei: 'Good', flyingstars: 'Good', ninestar: 'Good', western: 'Avoid', numerology: 'Avoid' })
    expect(split).toMatchObject({ grade: 'Fair', agree: 4, against: 2 })
    expect(split.score).toBeGreaterThan(by({}).score)
    expect(by({}, 'Avoid').grade).toBe('Avoid')
    expect(combine([a('thai', 'Avoid')]).grade).toBe('Avoid')
  })
  it('lets firm rules from two traditions cap the day at Mixed, and shows a lone one without the cap', () => {
    const ban = (id: ArtId): ArtDay => ({ ...a(id, 'Avoid'), score: -99, bans: ['The almanac says avoid this.'] })
    const two = ART_ORDER.map((id) => (id === 'bazi' || id === 'thai' ? ban(id) : a(id, 'Excellent')))
    expect(combine(two).grade).toBe('Fair')
    const one = ART_ORDER.map((id) => (id === 'thai' ? ban(id) : a(id, 'Excellent')))
    expect(combine(one).grade).toBe('Excellent')
  })
  it('runs every art over a month, keeps the filters, and ranks without Avoid days', () => {
    const purpose = PURPOSES.find((p) => p.id === 'move')!
    const days = findDays(ART_ORDER, { purpose, from: { year: 2026, month: 12, day: 15 }, days: 30, person: po, place: BANGKOK })
    expect(days).toHaveLength(30)
    expect(days.every((d) => d.arts.length === 9)).toBe(true)
    const ranked = rankDays(days)
    expect(ranked.every((d) => d.grade !== 'Avoid')).toBe(true)
    for (let i = 1; i < ranked.length; i++) expect(ranked[i - 1].score).toBeGreaterThanOrEqual(ranked[i].score)
    const weekends = findDays(['numerology'], { purpose, from: { year: 2026, month: 12, day: 15 }, days: 14, person: po, place: BANGKOK, weekendsOnly: true })
    expect(weekends.map((d) => d.weekday).every((w) => w === 0 || w === 6)).toBe(true)
    expect(weekends).toHaveLength(4)
  })
  it('works without a person', () => {
    const purpose = PURPOSES.find((p) => p.id === 'any')!
    const days = findDays(ART_ORDER, { purpose, from: { year: 2027, month: 1, day: 1 }, days: 3, person: null, place: BANGKOK })
    expect(days).toHaveLength(3)
    expect(days[0].arts.length).toBeGreaterThanOrEqual(7) // Zi Wei needs a chart
  })
})
