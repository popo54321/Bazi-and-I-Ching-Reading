// The Bazi, Saju and Zi Wei views on the Readings page lead with everyday
// words (Po's rule, 16 December 2026): no cell, row heading or board box may
// hold only Chinese or Korean, and the Thai view has no English left in it.
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computeChart, type ChartInput } from '../chart/engine/chart.ts'
import type { Lang } from '../i18n/lang.ts'
import BaziView from '../arts/bazi/BaziView.tsx'
import SajuView from '../arts/saju/SajuView.tsx'
import ZiweiView from '../arts/ziwei/ZiweiView.tsx'

const state = vi.hoisted(() => ({ lang: 'en' as 'en' | 'th' }))
vi.mock('../i18n/lang.ts', async (orig) => {
  const m = await orig<typeof import('../i18n/lang.ts')>()
  return {
    ...m,
    useLang: () => [state.lang, () => {}],
    tr: (t: { en: string; th?: string }) => (state.lang === 'th' && t.th ? t.th : t.en),
    pick: <T,>(table: { en: T; th?: T }) => (state.lang === 'th' && table.th ? table.th : table.en),
  }
})
afterEach(() => {
  state.lang = 'en'
})

const PEOPLE: ChartInput[] = [
  { date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' },
  { date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5, gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' },
]

const CJK = /[㐀-鿿가-힯]/
const READABLE = /[A-Za-zก-๛]/
const ENGLISH = /\b(the|and|your|you|is|of|in|to|with|for|year|years|pillar|stem|branch|master|wood|fire|earth|metal|water|strong|weak|star|stars|age|now|none|seen|points|days|helper|main|lunar|male|female)\b/i

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim()

/** Every table cell, row heading, strip box and board box in the page. */
function cells(html: string): string[] {
  const out: string[] = []
  for (const re of [/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/g, /<button class="zw-cell[^"]*"[^>]*>([\s\S]*?)<\/button>/g, /<div class="saju-cell[^"]*">([\s\S]*?)<\/div><\/div>/g, /<div class="luck-col[^"]*"[^>]*>([\s\S]*?)<\/div><\/div>/g])
    for (const m of html.matchAll(re)) out.push(text(m[1]))
  return out.filter(Boolean)
}

function render(lang: Lang, input: ChartInput): string {
  state.lang = lang
  const chart = computeChart(input)
  return [BaziView, SajuView, ZiweiView].map((V) => renderToStaticMarkup(<V chart={chart} name="Test" />)).join('\n')
}

describe('Readings views in plain words', () => {
  for (const lang of ['th', 'en'] as const)
    it(`no cell is Chinese or Korean only (${lang})`, () => {
      for (const p of PEOPLE) {
        const all = cells(render(lang, p))
        expect(all.length).toBeGreaterThan(60)
        for (const c of all) if (CJK.test(c)) expect(c, c).toMatch(READABLE)
      }
    })

  it('leads with plain words and keeps the terms as notes', () => {
    const html = render('en', PEOPLE[0])
    for (const s of ['How strong you are and what helps you', 'Role in your life', 'Your life in ten-year periods', 'Details for Saju readers', 'Details for Zi Wei readers', 'Peace of mind'])
      expect(html).toContain(s)
    expect(html).toContain('십성')
    expect(html).toContain('命宮')
    expect(html).not.toMatch(/undefined|NaN/)
  })

  it('has no English left in the Thai Saju and Zi Wei charts', () => {
    for (const p of PEOPLE) {
      state.lang = 'th'
      const chart = computeChart(p)
      for (const V of [SajuView, ZiweiView]) {
        const html = renderToStaticMarkup(<V chart={chart} />)
        // The chart cards only: the reading below has its own Thai checks, and the copy text stays English.
        const card = html.slice(0, html.indexOf('class="reading'))
        const details = /<details class="tech">[\s\S]*?<\/details>/g
        for (const line of card.replace(details, '').replace(/<[^>]+>/g, '\n').split('\n')) expect(line, line).not.toMatch(ENGLISH)
      }
    }
  })
})
