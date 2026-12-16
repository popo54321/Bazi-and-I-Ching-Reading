// Thai version of plainViews.test.tsx. Server rendering reads the language from
// the server snapshot (always English), so Thai is forced here.
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../chart/engine/chart.ts'
import ThaiView from '../arts/thai/ThaiView.tsx'
import VedicView from '../arts/vedic/VedicView.tsx'
import WesternView from '../arts/western/WesternView.tsx'
import { THAI_VIEW } from '../arts/thai/plainView.ts'
import { VEDIC_VIEW } from '../arts/vedic/plainView.ts'
import { WESTERN_VIEW } from '../arts/western/plainView.ts'
import { TERMS_TH, jargonCells } from './plainViews.check.ts'

vi.mock('../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../i18n/lang.ts')>()
  return { ...real, useLang: () => ['th', real.setLang] as const }
})

const mem = new Map<string, string>([['bazi.lang.v1', 'th']])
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

const po = computeChart({ gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day', date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75 })

/** Every string in a word set, functions called with sample values. */
function strings(x: unknown): string[] {
  if (typeof x === 'string') return [x]
  if (typeof x === 'function') {
    const f = x as (...a: unknown[]) => unknown
    const r = f(3, 'ดาวเสาร์')
    // A function that takes one object of facts gets 3 for every fact.
    return strings(typeof r === 'string' && r.includes('undefined') ? f(new Proxy({}, { get: () => 3 })) : r)
  }
  if (Array.isArray(x)) return x.flatMap(strings)
  if (x && typeof x === 'object') return Object.values(x).flatMap(strings)
  return []
}

describe('chart cards in plain words (Thai)', () => {
  it('Thai art', () => {
    const html = renderToString(<ThaiView chart={po} />)
    expect(jargonCells(html, TERMS_TH)).toEqual([])
    expect(html).toContain('สีมงคลของคุณในแต่ละเรื่อง')
    expect(html).toContain('พลังชีวิตไปทางไหน')
    expect(html).toContain('ดูรายละเอียด<!-- --> · เจ้าเรือนลัคนา')
  })
  it('Vedic', () => {
    const html = renderToString(<VedicView chart={po} />)
    expect(jargonCells(html, TERMS_TH)).toEqual([])
    expect(html).toContain('ช่วงต่างๆ ของชีวิต')
  })
  it('Western', () => {
    const html = renderToString(<WesternView chart={po} />)
    expect(jargonCells(html, TERMS_TH)).toEqual([])
    expect(html).toContain('ดวงกำเนิดของคุณ')
  })
  it('the Thai word sets have no English left in them, apart from chart names and symbols', () => {
    for (const set of [THAI_VIEW.th, VEDIC_VIEW.th, WESTERN_VIEW.th]) {
      const left = strings(set).map((s) => s.replace(/\b(D1|D9|D10|MC)\b/g, '')).filter((s) => /[A-Za-z]{2,}/.test(s))
      expect(left).toEqual([])
    }
  })
})
