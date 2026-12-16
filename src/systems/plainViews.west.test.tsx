// The Thai, Vedic and Western chart cards on Readings lead with everyday words:
// no table cell shows an art term without plain words beside it, and the
// reading's part titles are the everyday ones, with the art's title as a note.
import { beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart, type ChartInput } from '../chart/engine/chart.ts'
import ThaiView from '../arts/thai/ThaiView.tsx'
import VedicView from '../arts/vedic/VedicView.tsx'
import WesternView from '../arts/western/WesternView.tsx'
import { TERMS_EN, jargonCells } from './plainViews.check.ts'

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

const base = { gender: 'male' as const, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const PEOPLE: Record<string, ChartInput> = {
  po: { ...base, date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75 },
  london: { ...base, gender: 'female', date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5 },
  noTime: { ...base, date: { year: 2000, month: 2, day: 29 }, time: null, timeZone: 'Asia/Tokyo', longitude: 139.7, latitude: 35.7 },
}

describe('chart cards in plain words (English)', () => {
  it('the check catches a cell with only a term, or a term as the main words', () => {
    expect(jargonCells('<table><tr><td><span class="small muted">lagna</span></td><td>exalted</td><td>at its strongest <span class="small muted">exalted</span></td></tr></table>', TERMS_EN)).toEqual(['lagna', 'exalted'])
  })

  for (const [k, input] of Object.entries(PEOPLE)) {
    const chart = computeChart(input)
    it(`Thai for ${k}`, () => {
      const html = renderToString(<ThaiView chart={chart} name="Po" />)
      expect(jargonCells(html, TERMS_EN)).toEqual([])
      expect(html).toContain('Your lucky colours for each part of life')
      expect(html).toContain('Details for Thai astrology readers')
      expect(html).not.toContain('undefined')
    })
    it(`Vedic for ${k}`, () => {
      const html = renderToString(<VedicView chart={chart} name="Po" />)
      expect(jargonCells(html, TERMS_EN)).toEqual([])
      expect(html).toContain('Your life chapters')
      expect(html).toContain('Details for Vedic astrology readers')
      expect(html).not.toContain('undefined')
    })
    it(`Western for ${k}`, () => {
      const html = renderToString(<WesternView chart={chart} name="Po" />)
      expect(jargonCells(html, TERMS_EN)).toEqual([])
      expect(html).toContain('Details for Western astrology readers')
      expect(html).not.toContain('undefined')
    })
  }

  it('reading titles lead with everyday words and keep the art’s title as a note', () => {
    const html = renderToString(<ThaiView chart={computeChart(PEOPLE.po)} />)
    expect(html).toContain('Where your life energy goes')
    expect(html).toContain('Show the detail<!-- --> · Lord of the rising sign · เจ้าเรือนลัคนา')
  })
})
