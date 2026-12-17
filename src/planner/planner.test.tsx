// @vitest-environment happy-dom
// Your year in plain words (ROADMAP J15): the month grid's facts for Po, the element guide, and the
// three places it shows (Calendar, Readings, Year ahead's "Print my year"), in English and Thai.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { computeChart } from '../chart/engine/chart.ts'
import { gdPerson } from '../calendar/gooddays/person.ts'
import { _resetPeopleCache } from '../people/people.ts'
import { bestDays, monthPlan, OFFICER_ORDER } from './month.ts'
import { MonthGrid } from './MonthGrid.tsx'
import { renderToString } from 'react-dom/server'
import { elementGuide } from './elements.ts'
import { PLANNER_WORDS } from './words.ts'
import { officerTone } from '../calendar/plainDay.ts'
import CalendarPage from '../pages/calendar/CalendarPage.tsx'
import ReadPage from '../pages/readings/ReadPage.tsx'
import YearAheadPage from '../pages/yearahead/YearAheadPage.tsx'

// Po, as in src/golden/fixtures.ts (which this happy-dom test cannot load: it replaces localStorage).
const FORM = { name: 'Po', date: '1994-04-15', time: '09:31', timeUnknown: false, place: { name: 'Bangkok', country: 'Thailand', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }, manualZone: '', manualLongitude: '', manualLatitude: '', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }
const po = gdPerson(computeChart({ date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }), 'Po')
function savePeople() {
  localStorage.setItem('bazi.people.v1', JSON.stringify({ people: [{ id: 'po', form: FORM, updated: '2026-12-01T00:00:00.000Z' }], activeId: 'po', meId: 'po' }))
  _resetPeopleCache()
}

describe('month plan', () => {
  const days = monthPlan(2026, 12, po, 7)
  const day = (n: number) => days[n - 1]

  it('reads every day of December 2026 for Po', () => {
    expect(days).toHaveLength(31)
    expect(day(1)).toMatchObject({ iso: '2026-12-01', weekday: 2, officer: '开', god: '偏印', verdict: 'challenging', pillar: '己酉', direction: 'North-east' })
    expect(day(4)).toMatchObject({ officer: '除', god: '伤官', verdict: 'favourable' })
    // 5 December is a 癸丑 day: 丑 clashes Po's 未 day branch.
    expect(day(5).links).toEqual([{ kind: 'clash', with: 'day' }])
    // 8 December, 丙辰: 辰 clashes Po's 戌 year branch.
    expect(day(8).links).toEqual([{ kind: 'clash', with: 'year' }])
    // 7 December, 乙卯: 卯 combines with 戌 (六合) and joins 未 (亥卯未).
    expect(day(7).links).toEqual([{ kind: 'friend', with: 'day' }, { kind: 'friend', with: 'year' }])
    for (const d of days) expect(d.colours.length).toBeGreaterThan(0)
  })

  it('lists the best days: good for Po, no clash, not a no-start day', () => {
    expect(bestDays(days, (o) => officerTone(o) !== 'bad').map((d) => d.day)).toEqual([4, 6, 7, 16])
  })

  it('has a tip for every day officer, in both languages', () => {
    for (const o of OFFICER_ORDER) {
      expect(PLANNER_WORDS.en.tip[o]).toBeTruthy()
      expect(PLANNER_WORDS.th.tip[o]).toBeTruthy()
    }
  })

  it('starts the week on Sunday: 1 December 2026, a Tuesday, has two blank boxes before it', () => {
    const html = renderToString(<MonthGrid days={days} lang="en" />)
    const heads = [...html.matchAll(/class="plan-wdh"[^>]*>([^<]+)</g)].map((m) => m[1])
    expect(heads).toEqual(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    expect(html.match(/class="plan-blank"/g)).toHaveLength(2)
  })
})

describe('element guide', () => {
  it('gives Po Wood and Water to use, Earth to use less, and the Gua 6 directions', () => {
    const g = elementGuide(po)
    expect(g.dayMaster.element).toBe('Metal')
    expect(g.helps.map((h) => h.element)).toEqual(['Wood', 'Water'])
    expect(g.less.map((h) => h.element)).toEqual(['Earth'])
    expect(g.gua?.number).toBe(6)
    // 乾 (Gua 6): 生氣 west, 天醫 north-east, 延年 south-west, 伏位 north-west.
    expect(g.gua?.directions.map((d) => d.direction.en)).toEqual(['West', 'North-east', 'South-west', 'North-west'])
  })
})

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
  _resetPeopleCache()
})
function show(el: React.ReactNode, lang: 'en' | 'th', people = true) {
  if (people) savePeople()
  localStorage.setItem('bazi.lang.v1', lang)
  box = document.createElement('div')
  document.body.append(box)
  root = createRoot(box)
  act(() => root!.render(el))
}
const button = (text: string) => [...box.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

describe('Calendar: For you, in plain words', () => {
  it('opens on this month for the person, in English', () => {
    show(<CalendarPage />, 'en')
    expect(box.querySelector('.plan-month h3')!.textContent).toBe('Your month: December 2026')
    expect(box.querySelectorAll('.plan-day')).toHaveLength(31)
    expect(box.textContent).toContain('Open, begin')
    expect(box.textContent).toContain('Brings: special skills')
    expect(box.textContent).toContain('Clashes with you')
    expect(box.textContent).toContain('Lucky way: North-east')
    expect(box.querySelector('.plan-best')!.textContent).toContain('Fri 4 December')
    act(() => button('Next month ›').click())
    expect(box.querySelector('.plan-month h3')!.textContent).toBe('Your month: January 2027')
    expect(box.querySelectorAll('.plan-day')).toHaveLength(31)
  })

  it('in Thai, and switches to the art calendars and back', () => {
    show(<CalendarPage />, 'th')
    expect(box.querySelector('.plan-month h3')!.textContent).toBe('เดือนนี้ของคุณ: ธันวาคม พ.ศ. 2569')
    expect(box.textContent).toContain('เด่นเรื่อง: ความรู้เฉพาะ')
    expect(box.textContent).toContain('ทิศดี: ตะวันออกเฉียงเหนือ')
    act(() => button('ปฏิทินแต่ละศาสตร์').click())
    expect(box.querySelector('.plan-month')).toBeNull()
    expect(box.querySelectorAll('.grid button.day').length).toBe(31)
    expect(localStorage.getItem('bazi.calendarView.v1')).toBe('arts')
    act(() => button('ของคุณ แบบอ่านง่าย').click())
    expect(box.querySelectorAll('.plan-day')).toHaveLength(31)
  })

  it('asks for birth details when the person has no usable birth date', () => {
    localStorage.setItem('bazi.people.v1', JSON.stringify({ people: [{ id: 'x', form: { ...FORM, date: '' }, updated: '2026-12-01T00:00:00.000Z' }], activeId: 'x', meId: 'x' }))
    _resetPeopleCache()
    show(<CalendarPage />, 'en', false)
    expect(box.textContent).toContain('Enter your birth details on the Birth details tab to see your own month.')
  })

  it('fills in the all-traditions badge once worked out', async () => {
    show(<CalendarPage />, 'en')
    for (let k = 0; k < 400 && box.querySelectorAll('.plan-grade').length < 31; k++) await act(() => sleep(50))
    expect(box.querySelectorAll('.plan-grade')).toHaveLength(31)
  }, 60000)
})

describe('Readings: Using your elements', () => {
  it.each(['en', 'th'] as const)('shows the guide (%s)', (lang) => {
    show(<ReadPage onEdit={() => {}} />, lang)
    act(() => button(lang === 'th' ? 'ใช้ธาตุของคุณ' : 'Using your elements').click())
    const card = box.querySelector('.el-guide')!
    expect(card).not.toBeNull()
    if (lang === 'en') {
      expect(card.textContent).toContain('Your own element is Metal. Your chart needs Wood and Water most.')
      expect(card.textContent).toContain('Wood: helps you most')
      expect(card.textContent).toContain('Earth: use less')
      expect(card.textContent).toContain('West: for money and getting ahead')
    } else {
      expect(card.textContent).toContain('ธาตุประจำตัวของคุณคือธาตุทอง ดวงของคุณต้องการธาตุไม้และธาตุน้ำมากที่สุด')
      expect(card.textContent).toContain('ทิศตะวันตก: เรื่องเงินและความก้าวหน้า')
    }
  })
})

describe('Year ahead: Print my year', () => {
  it('builds the year, then every month page', async () => {
    show(<YearAheadPage />, 'en')
    act(() => button('Print my year').click())
    expect(box.querySelector('.print-year h2')!.textContent).toBe('Po’s year')
    for (let k = 0; k < 200 && box.querySelectorAll('.print-month .plan-grid').length < 12; k++) await act(() => sleep(50))
    expect(box.querySelectorAll('.print-month .plan-grid')).toHaveLength(12)
    expect(box.querySelector('.print-year .el-guide')).not.toBeNull()
    expect(box.textContent).toContain('For entertainment only.')
    expect(button('Print or save as PDF').disabled).toBe(false)
    expect(document.body.classList.contains('printing-year')).toBe(true)
    act(() => button('Back to Year ahead').click())
    expect(box.querySelector('.print-year')).toBeNull()
    expect(document.body.classList.contains('printing-year')).toBe(false)
  }, 60000)
})
