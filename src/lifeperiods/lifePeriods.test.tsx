import { describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../chart/engine/chart.ts'
import { lifePeriods } from './lifePeriods.ts'
import LifePeriodsView from './LifePeriodsView.tsx'

let lang: 'en' | 'th' = 'en'
vi.mock('../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../i18n/lang.ts')>()
  return { ...real, useLang: () => [lang, real.setLang] as const }
})

const today = new Date('2026-12-15T05:00:00Z')
const po = computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' })
const noTime = computeChart({ date: { year: 1988, month: 11, day: 2 }, time: null, timeZone: 'Europe/London', gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' })

describe('life periods', () => {
  const lp = lifePeriods(po, today)
  const row = (art: string) => lp.rows.find((r) => r.art === art)!

  it('lines up every art that has long periods', () => {
    expect(lp.rows.map((r) => r.art)).toEqual(['thai', 'bazi', 'saju', 'ziwei', 'vedic', 'numerology', 'western', 'ninestar'])
    for (const r of lp.rows) {
      expect(r.spans.length, r.art).toBeGreaterThan(0)
      expect(r.spans.filter((s) => s.now), r.art).toHaveLength(1)
      for (const s of r.spans) expect(s.from).toBeLessThan(s.to)
    }
  })

  it('finds where Po stands now in each art', () => {
    // Born on a Friday: ศุกร์ 21 years, อาทิตย์ 6, then จันทร์ 15 from his 27th birthday.
    expect(row('thai').now?.term).toBe('ดาวเสวย จันทร์ (Moon)')
    expect(row('thai').now?.plain).toBe('home and feelings')
    expect(row('thai').next?.term).toBe('ดาวเสวย อังคาร (Mars)')
    // The same 辛未 ten-year pillar as the chart page, 2021 to 2031.
    expect(row('bazi').now?.term).toBe('大運 辛未')
    expect(Math.floor(row('bazi').now!.from)).toBe(2021)
    expect(row('saju').now?.term).toBe('대운 辛未')
    expect(row('vedic').now?.term).toBe('Jupiter mahadasha')
    // Life Path 6 (4 + 6 + 5), so the first pinnacle ends at 36 - 6 = 30, in 2024. The second
    // is day + year, 6 + 5 = 11, a master number, from 30 to 39.
    expect(row('numerology').now?.term).toBe('pinnacle 2, number 11')
    expect(Math.floor(row('numerology').now!.from)).toBe(2024)
    expect(row('ninestar').now?.term).toBe('坎宮 停滞運')
    expect(row('ninestar').now?.tone).toBe('rest')
    expect(Math.floor(row('ninestar').next!.from)).toBe(2028)
  })

  it('leaves Zi Wei out without a birth time and says why', () => {
    const r = lifePeriods(noTime, today).rows.find((x) => x.art === 'ziwei')!
    expect(r.spans).toEqual([])
    expect(r.missing).toBe('Needs a birth time.')
  })

  it('renders a timeline and a list led by plain words, terms in grey', () => {
    lang = 'en'
    const en = renderToString(<LifePeriodsView chart={po} today={today} />)
    expect(en).toContain('Life periods')
    expect(en.match(/class="lp-lane /g)).toHaveLength(8)
    expect(en.match(/class="lp-span [a-z]+ now"/g)).toHaveLength(8)
    expect(en).toContain('Now: home and feelings, 2021 to 2036.<span class="small muted"> <!-- -->ดาวเสวย จันทร์ (Moon)</span>')
    // Each list line's text outside the grey notes has no Chinese, Korean or Japanese script.
    const items = en.split('<li class="lp-item').slice(1)
    expect(items).toHaveLength(8)
    for (const li of items) {
      const bare = li.replace(/^[^>]*>/, '').replace(/<span class="small muted">.*?<\/span>/g, '').replace(/<[^>]*>/g, ' ')
      expect(bare).not.toMatch(/[぀-ヿ㐀-鿿가-힯]/)
    }
  })

  it('has Thai with no English left outside the notes', () => {
    lang = 'th'
    const th = renderToString(<LifePeriodsView chart={po} today={today} />)
    expect(th).toContain('ช่วงชีวิต')
    expect(th).toContain('ตอนนี้: บ้านและความรู้สึก ปี 2021 ถึง 2036')
    const items = th.split('<li class="lp-item').slice(1)
    for (const li of items) {
      const bare = li.replace(/^[^>]*>/, '').replace(/<span class="small muted">.*?<\/span>/g, '').replace(/<[^>]*>/g, ' ')
      expect(bare).not.toMatch(/[A-Za-z]{3,}/)
      expect(bare).not.toMatch(/[぀-ヿ㐀-鿿가-힯]/)
    }
  })
})
