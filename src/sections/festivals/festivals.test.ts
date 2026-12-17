// Festivals and offerings (J8): every festival is written in both languages,
// names its sources and has a date rule, and the dates match published calendars.
import { describe, expect, it } from 'vitest'
import { purposeById } from '../../calendar/purposes.ts'
import { isoOf } from '../../core/time/date.ts'
import { FESTIVALS } from './data.ts'
import { DATED_IDS, festivalDate, FESTIVAL_YEARS } from './dates.ts'
import { hinduDate, type HinduRule } from './hindu.ts'
import { CULTURES } from './types.ts'

const THAI = /[฀-๿]/
const iso = (id: string, year: number) => {
  const d = festivalDate(id, year)
  return d ? isoOf(d.start) : null
}
const isoEnd = (id: string, year: number) => {
  const d = festivalDate(id, year)
  return d?.end ? isoOf(d.end) : null
}

/** Every { en, th } pair inside a value. */
function pairs(v: unknown, out: { en: string; th: string }[] = []): { en: string; th: string }[] {
  if (Array.isArray(v)) for (const x of v) pairs(x, out)
  else if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>
    if (typeof o.en === 'string' && 'th' in o) out.push(o as { en: string; th: string })
    for (const x of Object.values(o)) pairs(x, out)
  }
  return out
}

describe('festival data', () => {
  it('has unique ids, sources with links, and every text in both languages', () => {
    const ids = FESTIVALS.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const f of FESTIVALS) {
      expect(f.id).toMatch(/^[a-z0-9-]+$/)
      expect(f.sources.length, f.id).toBeGreaterThan(0)
      for (const s of f.sources) expect(s.url, f.id).toMatch(/^https:\/\//)
      expect(f.offerings.length, f.id).toBeGreaterThan(0)
      expect(f.whatToDo.length, f.id).toBeGreaterThan(0)
      for (const p of pairs(f)) {
        expect(p.en.trim(), f.id).toBeTruthy()
        expect(p.th, `${f.id}: ${p.en}`).toMatch(THAI)
      }
    }
  })

  it('covers all four traditions, with at least eight festivals each', () => {
    for (const c of CULTURES) expect(FESTIVALS.filter((f) => f.culture === c).length, c).toBeGreaterThanOrEqual(8)
  })

  it('gives every festival a date rule, and every rule a festival', () => {
    expect([...DATED_IDS].sort()).toEqual(FESTIVALS.map((f) => f.id).sort())
  })

  it('links only to purposes Good days has, within its longest search', () => {
    for (const f of FESTIVALS)
      for (const l of f.goodDays ?? []) {
        expect(purposeById(l.purpose), `${f.id}: ${l.purpose}`).toBeTruthy()
        expect(l.days, f.id).toBeGreaterThan(0)
        expect(l.days, f.id).toBeLessThanOrEqual(120)
      }
  })

  it('finds a day for every festival in every year from 2000 to 2060', () => {
    for (let y = 2000; y <= 2060; y++)
      for (const id of DATED_IDS) {
        const d = festivalDate(id, y)
        expect(d, `${id} ${y}`).not.toBeNull()
        expect(d!.start.year, `${id} ${y}`).toBe(y)
      }
  })

  it('gives no date outside the years the calendars cover', () => {
    expect(festivalDate('songkran', FESTIVAL_YEARS.from - 1)).toBeNull()
    expect(festivalDate('songkran', FESTIVAL_YEARS.to + 1)).toBeNull()
  })
})

describe('festival dates', () => {
  it('Thai Buddhist days 2026 (the official holidays: an extra eighth month this year)', () => {
    expect(iso('makha-bucha', 2026)).toBe('2026-03-03')
    expect(iso('visakha-bucha', 2026)).toBe('2026-05-31')
    expect(iso('asanha-bucha', 2026)).toBe('2026-07-29')
    expect(iso('khao-phansa', 2026)).toBe('2026-07-30')
    expect(iso('ok-phansa', 2026)).toBe('2026-10-26')
    expect(iso('loy-krathong', 2026)).toBe('2026-11-24')
    expect(isoEnd('kathin', 2026)).toBe('2026-11-24')
    expect(iso('loy-krathong', 2025)).toBe('2025-11-05')
  })

  it('Sart Thai falls on the last day of the tenth lunar month', () => {
    expect(iso('sart-thai', 2025)).toBe('2025-09-22')
    expect(iso('sart-thai', 2026)).toBe('2026-10-11')
  })

  it('Chinese New Year: shopping day, offering day and New Year’s Day', () => {
    // New Year's Day: 29 Jan 2025, 17 Feb 2026, 6 Feb 2027, 26 Jan 2028.
    expect([iso('chinese-new-year', 2025), isoEnd('chinese-new-year', 2025)]).toEqual(['2025-01-27', '2025-01-29'])
    expect(isoEnd('chinese-new-year', 2026)).toBe('2026-02-17')
    expect(isoEnd('chinese-new-year', 2027)).toBe('2027-02-06')
    expect(isoEnd('chinese-new-year', 2028)).toBe('2028-01-26')
  })

  it('Chinese lunar festivals and solar terms', () => {
    expect(iso('mid-autumn', 2025)).toBe('2025-10-06')
    expect(iso('mid-autumn', 2026)).toBe('2026-09-25')
    expect(iso('dragon-boat', 2025)).toBe('2025-05-31')
    expect(iso('ghost-festival', 2025)).toBe('2025-09-06')
    expect([iso('vegetarian-festival', 2025), isoEnd('vegetarian-festival', 2025)]).toEqual(['2025-10-21', '2025-10-29'])
    expect(iso('qingming', 2025)).toBe('2025-04-04')
    expect(iso('qingming', 2026)).toBe('2026-04-05')
    expect(iso('dongzhi', 2025)).toBe('2025-12-21')
  })

  it('Japanese days by the solar terms: Setsubun and the Higan weeks', () => {
    expect(iso('setsubun', 2025)).toBe('2025-02-02')
    expect(iso('setsubun', 2026)).toBe('2026-02-03')
    expect([iso('spring-higan', 2026), isoEnd('spring-higan', 2026)]).toEqual(['2026-03-17', '2026-03-23'])
    expect([iso('autumn-higan', 2026), isoEnd('autumn-higan', 2026)]).toEqual(['2026-09-20', '2026-09-26'])
  })

  // timeanddate.com's tables for India, 2021 to 2031 (opened 17 December 2026).
  // Holi there is the day of colours, the day after the bonfire this app starts with.
  const TAD: Record<Exclude<HinduRule, 'makar-sankranti'>, string[]> = {
    holi: ['03-29', '03-18', '03-08', '03-25', '03-14', '03-04', '03-22', '03-11', '03-01', '03-20', '03-09'],
    'maha-shivaratri': ['03-11', '03-01', '02-18', '03-08', '02-26', '02-15', '03-06', '02-23', '02-11', '03-02', '02-20'],
    'raksha-bandhan': ['08-22', '08-11', '08-30', '08-19', '08-09', '08-28', '08-17', '08-05', '08-23', '08-13', '08-02'],
    janmashtami: ['08-30', '08-19', '09-07', '08-26', '08-16', '09-04', '08-25', '08-13', '09-01', '08-21', '08-10'],
    'ganesh-chaturthi': ['09-10', '08-31', '09-19', '09-07', '08-27', '09-14', '09-04', '08-23', '09-11', '09-01', '09-20'],
    navaratri: ['10-07', '09-26', '10-15', '10-03', '09-22', '10-11', '09-30', '09-19', '10-08', '09-28', '10-17'],
    dussehra: ['10-15', '10-05', '10-24', '10-12', '10-02', '10-20', '10-09', '09-27', '10-16', '10-06', '10-25'],
    diwali: ['11-04', '10-24', '11-12', '10-31', '10-20', '11-08', '10-29', '10-17', '11-05', '10-26', '11-14'],
  }
  it.each(Object.entries(TAD))('Hindu %s matches timeanddate.com for 2021–2031', (rule, want) => {
    const got = want.map((_, i) => {
      const y = 2021 + i
      const d = hinduDate(rule as HinduRule, y)!
      if (rule === 'holi') return isoEnd('holi', y)!.slice(5)
      return isoOf(d).slice(5)
    })
    expect(got).toEqual(want)
  })

  it('Makar Sankranti: the day the Sun enters Capricorn, the next day if after sunset', () => {
    // 2024: 02:43 on the 15th; 2027 and 2031: after sunset on the 14th, so the 15th.
    expect([2024, 2025, 2026, 2027, 2028, 2031].map((y) => iso('makar-sankranti', y)!.slice(5))).toEqual(['01-15', '01-14', '01-14', '01-15', '01-15', '01-15'])
  })
})
