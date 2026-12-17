// @vitest-environment happy-dom
// Tapping a day on the Calendar tab opens that day's reading, the one the Today
// tab gives (Po asked, 16 December 2026), for every art's calendar, in Thai and
// English. Closing it leaves a button that opens it again.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import CalendarPage from './CalendarPage.tsx'
import { ART_IDS } from '../../arts/registry.ts'

let root: Root | null = null
let box: HTMLDivElement
beforeAll(() => {
  ;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true
})
afterEach(() => {
  act(() => root?.unmount())
  root = null
  box?.remove()
  localStorage.clear()
})

function show(art: string, lang: 'en' | 'th') {
  localStorage.setItem('bazi.lang.v1', lang)
  localStorage.setItem('bazi.calendarArt', art)
  localStorage.setItem('bazi.calendarView.v1', 'arts')
  box = document.createElement('div')
  document.body.append(box)
  root = createRoot(box)
  act(() => root!.render(<CalendarPage />))
}

/** Taps the 20th of the month shown (December 2026): the grid's day buttons start at the 1st. */
function tap20() {
  const days = box.querySelectorAll<HTMLButtonElement>('.grid button.day')
  expect(days.length).toBe(31)
  act(() => days[19].click())
}

const panel = () => box.querySelector('.cal-day-reading')

describe('Calendar: tap a day to read it like Today', () => {
  it.each(ART_IDS)('%s, in English', (art) => {
    show(art, 'en')
    expect(panel()).toBeNull()
    tap20()
    const p = panel()!
    expect(p).not.toBeNull()
    expect(p.querySelector('h3')!.textContent).toBe('Your day Sunday 20 December 2026')
    expect(p.textContent).toContain('Sunday 2026-12-20')
    expect(p.textContent).toContain('The day overall')
    expect(p.textContent).toContain('All arts together through the day')
    expect(p.textContent).toContain('Lucky colours and numbers for the day')
    expect(p.textContent).toContain('Each art through the day')
    expect(p.textContent).not.toContain('Right now')
  })

  it.each(ART_IDS)('%s, in Thai', (art) => {
    show(art, 'th')
    tap20()
    const p = panel()!
    expect(p).not.toBeNull()
    expect(p.querySelector('h3')!.textContent).toBe('ดวงประจำวันของคุณ วันอาทิตย์ที่ 20 ธันวาคม พ.ศ. 2569')
    expect(p.textContent).toContain('ภาพรวมของวัน')
    expect(p.textContent).toContain('ทุกศาสตร์รวมกันตลอดวัน')
    expect(p.textContent).toContain('สีมงคลและเลขมงคลของวันนั้น')
    expect(p.textContent).not.toContain('The day overall')
  })

  it('closes, opens again, and reads today with "right now"', () => {
    show('thai', 'en')
    tap20()
    const close = [...panel()!.querySelectorAll('button')].find((b) => b.textContent === 'Close')!
    act(() => close.click())
    expect(panel()).toBeNull()
    const open = box.querySelector<HTMLButtonElement>('.cal-day-reopen button')!
    expect(open.textContent).toBe('Show your day: Sunday 20 December 2026')
    act(() => open.click())
    expect(panel()).not.toBeNull()
    // Today (15 December in Bangkok) reads like the Today tab, "right now" and all.
    const days = box.querySelectorAll<HTMLButtonElement>('.grid button.day')
    act(() => days[14].click())
    expect(panel()!.textContent).toContain('Today overall')
    expect(panel()!.textContent).toContain('Right now in each art')
  })
})
