import { afterEach, describe, expect, it } from 'vitest'
import { ALL_KEYS, KEYS, createStore, read, readJson, remove, write, writeJson } from '.'

// The saved-data keys as they are today. A change here means people lose what
// they saved: never rename or drop a key; a new key is added on purpose.
const TODAY = [
  'bazi-calendar-settings',
  'bazi.calendarArt',
  'bazi.calendarExport.v1',
  'bazi.calendarView.v1',
  'bazi.chartForm.v1',
  'bazi.flyingstars.gender.v1',
  'bazi.flyingstars.homes.v1',
  'bazi.flyingstarsCalendar',
  'bazi.fortune.art.v1',
  'bazi.goodDaysArt',
  'bazi.group.v1',
  'bazi.groupOpen.v1',
  'bazi.lang.v1',
  'bazi.learn.v1',
  'bazi.liuyao.history.v1',
  'bazi.match.v1',
  'bazi.myChart.v1',
  'bazi.ninestarCalendar',
  'bazi.numerologyCalendar',
  'bazi.numerologyNames.v1',
  'bazi.people.v1',
  'bazi.plum.history.v1',
  'bazi.readingMode.v1',
  'bazi.sajuCalendar',
  'bazi.shared.v1',
  'bazi.system.v1',
  'bazi.thaiCalendar',
  'bazi.today.v1',
  'bazi.tradition.v1',
  'bazi.vedicCalendar',
  'bazi.vedicCalendarPlace',
  'bazi.vedicStyle',
  'bazi.westernCalendar',
  'bazi.westernHouses',
  'bazi.yearahead.v1',
  'bazi.ziweiCalendar',
]

const g = globalThis as { localStorage?: Storage }
const original = g.localStorage
afterEach(() => {
  g.localStorage = original
})

describe('storage keys', () => {
  it('are exactly the keys in use today', () => {
    expect([...ALL_KEYS].sort()).toEqual(TODAY)
    expect(new Set(ALL_KEYS).size).toBe(ALL_KEYS.length)
  })
})

describe('storage', () => {
  it('reads and writes through localStorage', () => {
    const mem = new Map<string, string>()
    g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) } as Storage
    expect(read(KEYS.lang)).toBeNull()
    write(KEYS.lang, 'th')
    expect(read(KEYS.lang)).toBe('th')
    remove(KEYS.lang)
    expect(read(KEYS.lang)).toBeNull()
    expect(readJson(KEYS.match, { a: 1 })).toEqual({ a: 1 })
    writeJson(KEYS.match, { b: 2 })
    expect(readJson(KEYS.match, {})).toEqual({ b: 2 })
    mem.set(KEYS.match, 'not json')
    expect(readJson(KEYS.match, 'fallback')).toBe('fallback')
    mem.set(KEYS.match, 'null')
    expect(readJson(KEYS.match, {})).toBeNull()
  })

  it('never throws when storage is missing or blocked', () => {
    g.localStorage = undefined
    expect(read(KEYS.lang)).toBeNull()
    expect(readJson(KEYS.match, [])).toEqual([])
    const boom = () => {
      throw new Error('blocked')
    }
    g.localStorage = { getItem: boom, setItem: boom, removeItem: boom } as unknown as Storage
    expect(read(KEYS.lang)).toBeNull()
    expect(() => write(KEYS.lang, 'en')).not.toThrow()
    expect(() => writeJson(KEYS.match, {})).not.toThrow()
    expect(() => remove(KEYS.lang)).not.toThrow()
  })
})

describe('createStore', () => {
  it('tells its listeners until they leave', () => {
    let v = 1
    const s = createStore(() => v)
    let calls = 0
    const leave = s.subscribe(() => calls++)
    v = 2
    s.notify()
    expect(s.get()).toBe(2)
    leave()
    s.notify()
    expect(calls).toBe(1)
  })
})
