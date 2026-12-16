import { beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import type { ArtDay, TimeSlot } from '../../calendar/gooddays/types.ts'
import TodayPage from './TodayPage.tsx'
import { combinedSlots, nextGood, nowIn, slotAt } from './today.ts'

const mem = new Map<string, string>()
beforeAll(() => {
  globalThis.localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => void mem.set(k, String(v)),
    removeItem: (k: string) => void mem.delete(k),
    clear: () => mem.clear(),
    key: (i: number) => [...mem.keys()][i] ?? null,
    get length() {
      return mem.size
    },
  } as Storage
})

const slot = (from: number, to: number, rating: TimeSlot['rating']): TimeSlot => ({ from, to, rating, label: 'x' })
const art = (id: ArtDay['art'], slots?: TimeSlot[]): ArtDay => ({ art: id, score: 0, grade: 'Fair', reasons: [], warnings: [], slots })

describe('Today maths', () => {
  it('reads the date and minute at a time zone', () => {
    // 15 December 2026, 15:20 UTC is 22:20 in Bangkok and 16:20 in Paris.
    const at = new Date(Date.UTC(2026, 11, 15, 15, 20))
    expect(nowIn('Asia/Bangkok', at)).toEqual({ date: { year: 2026, month: 12, day: 15 }, iso: '2026-12-15', weekday: 2, minute: 22 * 60 + 20 })
    // 20:00 UTC is already the 16th in Bangkok.
    expect(nowIn('Asia/Bangkok', new Date(Date.UTC(2026, 11, 15, 20, 0))).iso).toBe('2026-12-16')
    expect(nowIn('Europe/Paris', at).minute).toBe(16 * 60 + 20)
  })

  it('finds the slot a minute falls in', () => {
    const s = [slot(0, 600, 'poor'), slot(600, 1440, 'good')]
    expect(slotAt(s, 599)?.rating).toBe('poor')
    expect(slotAt(s, 600)?.rating).toBe('good')
    expect(slotAt(undefined, 10)).toBeUndefined()
  })

  it('lays every art’s slots over each other and rates each stretch', () => {
    const arts = [
      art('bazi', [slot(0, 720, 'good'), slot(720, 1440, 'poor')]),
      art('thai', [slot(0, 360, 'poor'), slot(360, 1440, 'good')]),
      art('western', [slot(0, 1440, 'good')]),
      art('numerology'), // no hours: left out
    ]
    const c = combinedSlots(arts)
    // (good − poor) ÷ 3 arts: 1/3 counts as good.
    expect(c).toHaveLength(1) // good all day, so one stretch
    expect(c[0]).toMatchObject({ from: 0, to: 1440, rating: 'good', good: [2, 3], poor: [0, 1] })
    expect(c[0].label).toBe('2 to 3 of 3 arts good, 0 to 1 poor')
    expect(combinedSlots([art('numerology')])).toEqual([])
  })

  it('rates a stretch poor when most arts say poor, and finds the next good one', () => {
    const c = combinedSlots([art('bazi', [slot(0, 600, 'poor'), slot(600, 1440, 'good')]), art('thai', [slot(0, 900, 'poor'), slot(900, 1440, 'fair')])])
    expect(c.map((s) => [s.from, s.to, s.rating])).toEqual([
      [0, 600, 'poor'],
      [600, 900, 'fair'],
      [900, 1440, 'good'],
    ])
    expect(nextGood(c, 0)).toMatchObject({ from: 900 })
    expect(nextGood(c, 1000)).toMatchObject({ from: 900 }) // the stretch running now
    expect(nextGood(c.slice(0, 2), 0)).toBeUndefined()
  })
})

describe('Today page', () => {
  it('renders for nobody saved, with every art', () => {
    const html = renderToString(<TodayPage />)
    expect(html).toContain('今日')
    expect(html).toContain('Right now in each art')
    expect(html).toContain('Today overall')
  })
})
