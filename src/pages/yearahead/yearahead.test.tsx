import { beforeAll, describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import { computeChart } from '../../chart/engine/chart.ts'
import { gdPerson } from '../../calendar/gooddays/person.ts'
import YearAheadPage from './YearAheadPage.tsx'
import { filterYear, monthTone, yearAhead, yearArts, type ArtMonth } from '../../yearahead/yearAhead.ts'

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

const base = { date: { year: 1994, month: 4, day: 15 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male' as const, useTrueSolarTime: false, ziHourRule: 'next-day' as const }
const po = gdPerson(computeChart({ ...base, time: { hour: 9, minute: 31 } }), 'Po')
const ya = yearAhead(po, { year: 2027, month: 1 })
const at = (art: string) => ya.months.map((m) => m.arts.find((a) => a.art === art))

describe('Year ahead', () => {
  it('gives twelve months in order, from the start month', () => {
    expect(ya.months.map((m) => m.label)).toEqual(['January 2027', 'February 2027', 'March 2027', 'April 2027', 'May 2027', 'June 2027', 'July 2027', 'August 2027', 'September 2027', 'October 2027', 'November 2027', 'December 2027'])
    const late = yearAhead(po, { year: 2027, month: 11 }, 3)
    expect(late.months.map((m) => m.label)).toEqual(['November 2027', 'December 2027', 'January 2028'])
  })

  it('reads each month in Bazi, Hindu, Western, Nine Star Ki, Zi Wei and numerology', () => {
    for (const art of ['bazi', 'vedic', 'western', 'ninestar', 'ziwei', 'numerology']) expect(at(art).every(Boolean)).toBe(true)
    // The Chinese month from about 6 March 2027 is 癸卯.
    expect(at('bazi')[2]!.term).toContain('癸卯')
    // Personal Month: 1994-04-15 gives Personal Year 3 in 2027 (4+1+5+2+0+2+7 = 21 → 3), so January is 4.
    expect(at('numerology')[0]!.term).toBe('Personal Month 4')
    expect(at('numerology')[0]!.title).toBe('A month to work steadily and get organised')
  })

  it('leaves Zi Wei out when the birth time is not known', () => {
    const noTime = yearAhead(gdPerson(computeChart({ ...base, time: null })), { year: 2027, month: 1 })
    expect(noTime.months.every((m) => m.arts.every((a) => a.art !== 'ziwei'))).toBe(true)
    expect(noTime.months.every((m) => m.arts.some((a) => a.art === 'bazi'))).toBe(true)
  })

  it('lists the key dates in order, inside the window', () => {
    const terms = ya.events.map((e) => e.term)
    expect(terms.some((t) => t.startsWith('丁未 year (流年)'))).toBe(true)
    expect(ya.events.map((e) => e.title)).toContain('Your birthday')
    expect(terms.some((t) => t.startsWith('Solar return'))).toBe(true)
    expect(terms).toContain('Personal Year 3')
    expect(ya.events.some((e) => e.title.startsWith('Lunar New Year'))).toBe(true)
    expect(terms.filter((t) => t.startsWith('Mercury retrograde')).length).toBe(3)
    const days = ya.events.map((e) => Date.UTC(e.date.year, e.date.month - 1, e.date.day))
    expect([...days].sort((a, b) => a - b)).toEqual(days)
    expect(ya.events.every((e) => e.date.year === 2027)).toBe(true)
    // The 立春 of 2027 falls on 4 February.
    expect(ya.events.find((e) => e.term.startsWith('丁未'))!.date).toEqual({ year: 2027, month: 2, day: 4 })
  })

  it('marks a month from its topics, combined by tradition', () => {
    const a = (art: ArtMonth['art'], v: number, tone: ArtMonth['tone'] = 'mixed'): ArtMonth => ({ art, tone, title: '', text: '', term: '', topics: { work: v, money: v } })
    expect(monthTone([a('bazi', 2, 'good'), a('vedic', 1, 'good'), a('western', 1, 'good')]).tone).toBe('good')
    expect(monthTone([a('bazi', -2, 'hard'), a('vedic', -1, 'hard')])).toMatchObject({ tone: 'hard', hard: 2 })
    // Chinese say yes, Western say no: split on every topic, so the month is marked mixed and the topics say why.
    const split = monthTone([a('bazi', 2), a('western', -2)])
    expect(split.tone).toBe('mixed')
    expect(split.together.topics.work?.verdict).toBe('split')
    expect(monthTone([{ art: 'bazi', tone: 'neutral', title: '', text: '', term: '' }]).tone).toBe('neutral')
  })

  it('names best and hardest months only from months marked that way', () => {
    expect(ya.best.every((m) => m.tone === 'good')).toBe(true)
    expect(ya.hardest.every((m) => m.tone === 'hard')).toBe(true)
  })

  it('renders the forecast for the saved person', () => {
    mem.set(
      'bazi.people.v1',
      JSON.stringify({
        people: [{ id: 'p1', form: { name: 'Po', date: '1994-04-15', time: '09:31', timeUnknown: false, place: { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }, manualZone: '', manualLongitude: '', manualLatitude: '', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' }, updated: 1 }],
        activeId: 'p1',
        meId: 'p1',
      }),
    )
    const html = renderToString(<YearAheadPage />)
    expect(html).toContain('Month by month')
    expect(html).toContain('Best months')
    expect(html).toContain('Dates to note')
  })

  it('filters arts out and works the marks out again', () => {
    expect(filterYear(ya, [])).toBe(ya)
    const arts = yearArts(ya)
    expect(arts).toContain('bazi')
    const onlyBazi = filterYear(ya, arts.filter((a) => a !== 'bazi'))
    for (const m of onlyBazi.months) {
      expect(m.arts.map((a) => a.art)).toEqual(['bazi'])
      expect(m.tone).toBe(monthTone(m.arts).tone)
    }
    expect(onlyBazi.events.every((e) => e.art === 'bazi')).toBe(true)
    for (const m of onlyBazi.best) expect(m.tone).toBe('good')
    const none = filterYear(ya, arts)
    expect(none.months.every((m) => m.tone === 'neutral' && !m.arts.length)).toBe(true)
    expect(none.events).toEqual([])
  })
})
