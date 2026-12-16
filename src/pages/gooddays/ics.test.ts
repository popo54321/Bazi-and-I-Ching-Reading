import { describe, expect, it } from 'vitest'
import { bestStretch, fold, goodStretches, icsText, toIcs, zonedTime } from './ics.ts'
import { dayEvents, todayEvents } from './calendarFile.ts'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import type { ArtDay, TimeSlot } from '../../calendar/gooddays/types.ts'

const BKK = { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }
const now = new Date(Date.UTC(2026, 11, 15, 12, 0))
const slot = (from: number, to: number, rating: TimeSlot['rating']): TimeSlot => ({ from, to, rating, label: '' })
const art = (o: Partial<ArtDay>): ArtDay => ({ art: 'bazi', grade: 'Good', score: 5, reasons: ['A good day'], warnings: [], ...o }) as ArtDay
const day = (arts: ArtDay[]): DayResult => ({ date: { year: 2027, month: 1, day: 8 }, iso: '2027-01-08', weekday: 5, arts, agree: arts.length, against: 0, score: 5, grade: 'Good' })

describe('calendar file', () => {
  it('turns a local time into the right moment, also across clock changes', () => {
    expect(new Date(zonedTime({ year: 2027, month: 1, day: 8 }, 9 * 60, 'Asia/Bangkok')).toISOString()).toBe('2027-01-08T02:00:00.000Z')
    // London moves to summer time on 28 March 2027 at 01:00 UTC.
    expect(new Date(zonedTime({ year: 2027, month: 3, day: 28 }, 12 * 60, 'Europe/London')).toISOString()).toBe('2027-03-28T11:00:00.000Z')
    expect(new Date(zonedTime({ year: 2027, month: 3, day: 27 }, 12 * 60, 'Europe/London')).toISOString()).toBe('2027-03-27T12:00:00.000Z')
  })

  it('escapes text and folds long lines at 75 bytes, Thai included', () => {
    expect(icsText('a, b; c\\d\ne')).toBe('a\\, b\\; c\\\\d\\ne')
    const long = 'DESCRIPTION:' + 'ฤกษ์ดี '.repeat(40)
    const lines = fold(long).split('\r\n')
    expect(lines.length).toBeGreaterThan(1)
    for (const l of lines) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75)
    expect(lines.map((l, i) => (i ? l.slice(1) : l)).join('')).toBe(long)
  })

  it('writes all-day and timed events', () => {
    const text = toIcs(
      [
        { uid: 'a@x', date: { year: 2027, month: 12, day: 31 }, timeZone: 'Asia/Bangkok', title: 'Move house: good day' },
        { uid: 'b@x', date: { year: 2027, month: 1, day: 8 }, from: 540, to: 660, timeZone: 'Asia/Bangkok', title: 'Sign a contract: good time', description: 'Line one\nLine two' },
      ],
      'Good days',
      now,
    )
    expect(text.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true)
    expect(text).toContain('DTSTART;VALUE=DATE:20271231\r\nDTEND;VALUE=DATE:20280101')
    expect(text).toContain('DTSTART:20270108T020000Z\r\nDTEND:20270108T040000Z')
    expect(text).toContain('DESCRIPTION:Line one\\nLine two')
    expect(text).toContain('DTSTAMP:20261215T120000Z')
    expect(text.endsWith('END:VCALENDAR\r\n')).toBe(true)
  })

  it('picks the longest good stretch, inside waking hours when asked', () => {
    const slots = [slot(0, 420, 'good'), slot(420, 540, 'fair'), slot(540, 720, 'good'), slot(1260, 1440, 'good')]
    expect(goodStretches(slots, true).map((s) => [s.from, s.to])).toEqual([[540, 720]])
    expect(bestStretch([art({ slots })], false)).toMatchObject({ from: 0, to: 420 })
    expect(bestStretch([art({ slots })], true)).toMatchObject({ from: 540, to: 720 })
  })

  it('makes one event per day, timed at the best stretch or all day when there is none', () => {
    const common = { purpose: { id: 'contract', en: 'Sign a contract' }, place: BKK, name: 'Po', waking: true, key: 'all' }
    const timed = dayEvents([day([art({ slots: [slot(540, 660, 'good')], best: '09:00–11:00' })])], { ...common, shape: 'best' })[0]
    expect(timed).toMatchObject({ from: 540, to: 660, title: 'Sign a contract: good time', uid: '20270108-contract-all@destiny-atlas' })
    expect(timed.description).toContain('for Po')
    expect(timed.description).toContain('Chinese: Good. Best time 09:00–11:00. A good day.')
    const noSlots = dayEvents([day([art({ art: 'numerology' })])], { ...common, shape: 'best' })[0]
    expect(noSlots.from).toBeUndefined()
    expect(noSlots.title).toBe('Sign a contract: good day')
    expect(dayEvents([day([art({ slots: [slot(540, 660, 'good')] })])], { ...common, shape: 'day' })[0].from).toBeUndefined()
  })

  it('adds only the good stretches still ahead today', () => {
    const slots = [slot(420, 540, 'good'), slot(540, 600, 'poor'), slot(600, 720, 'good'), slot(900, 960, 'good')]
    const ev = todayEvents({ year: 2027, month: 1, day: 8 }, slots, 610, [art({})], { purpose: { id: 'any', en: 'Anything' }, place: BKK, waking: true })
    expect(ev.map((e) => [e.from, e.to])).toEqual([
      [600, 720],
      [900, 960],
    ])
  })
})
