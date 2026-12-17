// @vitest-environment happy-dom
// The Festivals and offerings page: the list for a year in date order, the
// tradition filter, the year switch, the detail, and the link to Good days.
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import FestivalsPage from './FestivalsPage.tsx'
import { dateLabel, festivalsOf, nextFestival } from './list.ts'
import { FESTIVAL_WORDS } from './words.ts'
import { FESTIVALS } from '../../sections/festivals/data.ts'
import { clearGoodDaysAsk, peekGoodDaysAsk } from '../gooddays/handoff.ts'

let root: Root | null = null
let box: HTMLDivElement
let went: string[] = []
beforeAll(() => {
  ;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true
  window.scrollTo = () => {}
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  box?.remove()
  localStorage.clear()
  clearGoodDaysAsk()
  went = []
})
async function show(lang: 'en' | 'th' = 'en') {
  localStorage.setItem('bazi.lang.v1', lang)
  box = document.createElement('div')
  document.body.append(box)
  root = createRoot(box)
  await act(async () => root!.render(<FestivalsPage go={(t) => went.push(t)} tabs={[]} />))
}
const click = (text: string) => {
  const b = [...box.querySelectorAll('button')].find((x) => x.textContent?.includes(text))
  if (!b) throw new Error(`no button “${text}”`)
  act(() => b.click())
}

describe('festival list', () => {
  it('puts a year’s festivals in date order', () => {
    const list = festivalsOf(FESTIVALS, 2026, null)
    expect(list.length).toBe(FESTIVALS.length)
    expect(list[0].f.id).toBe('shogatsu')
    expect(list.at(-1)!.f.id).toBe('omisoka')
    const starts = list.map((x) => x.date.start.month * 100 + x.date.start.day)
    expect([...starts].sort((a, b) => a - b)).toEqual(starts)
    expect(festivalsOf(FESTIVALS, 2026, 'thai').every((x) => x.f.culture === 'thai')).toBe(true)
  })

  it('finds the next festival, into next year after the last one', () => {
    expect(nextFestival(FESTIVALS, { year: 2026, month: 11, day: 20 }, 'thai')).toEqual({ f: FESTIVALS.find((f) => f.id === 'kathin'), days: 0 })
    expect(nextFestival(FESTIVALS, { year: 2026, month: 11, day: 25 }, 'thai')?.f.id).toBe('makha-bucha')
    expect(nextFestival(FESTIVALS, { year: 2026, month: 11, day: 22 }, 'indian')?.days).toBeGreaterThan(30)
  })

  it('writes dates in both languages', () => {
    expect(dateLabel({ start: { year: 2026, month: 4, day: 13 }, end: { year: 2026, month: 4, day: 15 } }, FESTIVAL_WORDS.en)).toBe('Mon 13 April – Wed 15 April')
    expect(dateLabel({ start: { year: 2026, month: 11, day: 24 } }, FESTIVAL_WORDS.th, true)).toBe('อ. 24 พฤศจิกายน 2026')
  })
})

describe('festivals page', () => {
  it('lists the festivals, filters by tradition and opens one', async () => {
    await show()
    expect(box.textContent).toContain('Festivals and offerings')
    expect(box.querySelectorAll('.shelf-card').length).toBe(FESTIVALS.length)
    click('Japanese')
    expect(box.querySelectorAll('.shelf-card').length).toBe(FESTIVALS.filter((f) => f.culture === 'japanese').length)
    click('Obon')
    expect(box.textContent).toContain('What to offer')
    expect(box.textContent).toContain('cucumber horse')
    expect(box.textContent).toContain('Where this comes from')
  })

  it('switches the year and shows that year’s date in the detail', async () => {
    await show()
    const now = Number(box.querySelector('.festival-year-now')!.textContent)
    click(`${now + 1} ›`)
    expect(box.querySelector('.festival-year-now')!.textContent).toBe(String(now + 1))
    click('Loy Krathong')
    expect(box.textContent).toContain(`${now + 1}:`)
  })

  it('opens Good days with the festival’s purpose and days', async () => {
    await show()
    click('Diwali')
    click('Open Good days')
    expect(went).toEqual(['gooddays'])
    const ask = peekGoodDaysAsk()!
    expect(['cleaning', 'gold']).toContain(ask.purpose)
    expect(ask.from).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('reads in Thai', async () => {
    await show('th')
    expect(box.textContent).toContain('เทศกาลและของไหว้')
    click('ลอยกระทง')
    expect(box.textContent).toContain('พระแม่คงคา')
    expect(box.textContent).toContain('ของไหว้')
  })
})
