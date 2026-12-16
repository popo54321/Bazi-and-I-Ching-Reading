import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import type { ArtDay, TimeSlot } from '../../calendar/gooddays/types.ts'
import { ART_NAMES, ART_NAMES_TH, artNameIn } from '../../calendar/gooddays/types.ts'
import TodayPage from './TodayPage.tsx'
import { combinedSlots, tallyLabel } from './today.ts'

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
afterAll(() => mem.clear())

const slot = (from: number, to: number, rating: TimeSlot['rating']): TimeSlot => ({ from, to, rating, label: 'x' })
const art = (id: ArtDay['art'], slots?: TimeSlot[]): ArtDay => ({ art: id, score: 0, grade: 'Fair', reasons: [], warnings: [], slots })

describe('Today in Thai', () => {
  it('counts the arts in Thai and keeps the English count', () => {
    const arts = [art('bazi', [slot(0, 720, 'good'), slot(720, 1440, 'poor')]), art('thai', [slot(0, 360, 'poor'), slot(360, 1440, 'good')]), art('western', [slot(0, 1440, 'good')])]
    expect(combinedSlots(arts)[0].label).toBe('2 to 3 of 3 arts good, 0 to 1 poor')
    expect(combinedSlots(arts, 'th')[0].label).toBe('ดี 2 ถึง 3 จาก 3 ศาสตร์ ไม่ดี 0 ถึง 1')
    expect(tallyLabel({ good: [2, 2], poor: [3, 3] }, 8)).toBe('2 of 8 arts good, 3 poor')
    expect(tallyLabel({ good: [2, 2], poor: [3, 3] }, 8, 'th')).toBe('ดี 2 จาก 8 ศาสตร์ ไม่ดี 3')
  })

  it('names every art in Thai', () => {
    for (const k of Object.keys(ART_NAMES) as (keyof typeof ART_NAMES)[]) {
      expect(ART_NAMES_TH[k], k).toMatch(/^[฀-๿ ]+$/)
      expect(artNameIn(k, 'en')).toBe(ART_NAMES[k].name)
    }
  })

  it('shows the page’s own words in Thai', () => {
    mem.set('bazi.lang.v1', 'th')
    const html = renderToString(<TodayPage />)
    mem.delete('bazi.lang.v1')
    for (const t of ['วันนี้', '今日', 'ภาพรวมวันนี้', 'ตอนนี้ในแต่ละศาสตร์', 'แต่ละศาสตร์ตลอดวัน', 'ทำอะไร', 'เวลาของ', 'สีมงคลและเลขมงคลวันนี้']) expect(html).toContain(t)
    for (const t of ['Today overall', 'Right now in each art', 'Each art through the day', 'What for', 'Times for', 'Waking hours', 'Why this rating?']) expect(html).not.toContain(t)
  })
})
