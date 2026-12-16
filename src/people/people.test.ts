import { beforeEach, describe, expect, it } from 'vitest'
import { _resetPeopleCache, addPerson, exportPeople, getPeople, importPeople, removePerson, setLocked, setMe, updatePerson } from './people.ts'
import { _resetMyChartCache, getMyChart } from '../arts/bazi/myChart.ts'
import { timeNotes } from './personChart.ts'
import { DEFAULT_FORM } from '../chart/formState.ts'

const store: Record<string, string> = {}
beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k]
  ;(globalThis as { localStorage?: Storage }).localStorage = {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v },
    removeItem: (k: string) => { delete store[k] },
  } as Storage
  _resetPeopleCache()
})

describe('people store', () => {
  it('starts with one person and carries over the old form', () => {
    store['bazi.chartForm.v1'] = JSON.stringify({ name: 'Po', date: '1994-04-15', time: '09:31' })
    const s = getPeople()
    expect(s.people).toHaveLength(1)
    expect(s.people[0].form.name).toBe('Po')
  })
  it('adds, edits, removes, exports and imports', () => {
    const first = getPeople().people[0].id
    const id = addPerson({ ...DEFAULT_FORM, name: 'Qiqi' })
    updatePerson(id, { ...DEFAULT_FORM, name: 'Qiqi', date: '1996-02-01' })
    setMe(first)
    const file = exportPeople()
    removePerson(id)
    expect(getPeople().people).toHaveLength(1)
    expect(importPeople(file)).toBe(2)
    const s = getPeople()
    expect(s.people.map((p) => p.form.name)).toContain('Qiqi')
    expect(s.meId).toBe(first)
    expect(() => importPeople('{"kind":"other"}')).toThrow()
  })
})

describe('gender migration', () => {
  it("reads people saved with 'unspecified' or no gender as male, and keeps female", () => {
    const { gender: _g, ...noGender } = DEFAULT_FORM
    store['bazi.people.v1'] = JSON.stringify({
      people: [
        { id: 'a', form: { ...DEFAULT_FORM, name: 'Old', gender: 'unspecified' }, updated: '2025-01-01T00:00:00Z' },
        { id: 'b', form: { ...noGender, name: 'Missing' }, updated: '2025-01-01T00:00:00Z' },
        { id: 'c', form: { ...DEFAULT_FORM, name: 'Her', gender: 'female' }, updated: '2025-01-01T00:00:00Z' },
        null,
      ],
      activeId: 'a',
      meId: null,
    })
    store['bazi.flyingstars.gender.v1'] = JSON.stringify({ a: 'female' })
    const s = getPeople()
    expect(s.people.map((p) => [p.form.name, p.form.gender])).toEqual([['Old', 'male'], ['Missing', 'male'], ['Her', 'female']])
    expect(store['bazi.flyingstars.gender.v1']).toBeUndefined()
  })
  it("imports an old file with 'unspecified' without crashing", () => {
    const file = JSON.stringify({
      kind: 'bazi-iching-people',
      version: 1,
      people: [{ id: 'x', form: { name: 'Old file', date: '1990-05-05', time: '10:00', gender: 'unspecified' } }],
      activeId: 'x',
      meId: 'x',
    })
    expect(importPeople(file, 'replace')).toBe(1)
    const p = getPeople().people[0]
    expect(p.form.gender).toBe('male')
    expect(p.form.place).toEqual(DEFAULT_FORM.place)
  })
  it('imports an old file with fortune-telling parts in it and ignores those parts', () => {
    // Fortune telling was taken out (16 December 2026); the file kind stays the same.
    const file = JSON.stringify({
      kind: 'bazi-iching-people',
      version: 1,
      people: [{ id: 'y', form: { ...DEFAULT_FORM, name: 'With casts', date: '1990-05-05' } }],
      activeId: 'y',
      meId: 'y',
      fortuneArt: 'plum',
      plumHistory: [{ at: '2026-12-01T10:00:00Z', q: 'New job?' }],
      liuyaoHistory: [{ values: [7, 8, 9, 7, 6, 8] }],
    })
    expect(importPeople(file, 'replace')).toBe(1)
    const s = getPeople()
    expect(s.people.map((p) => p.form.name)).toEqual(['With casts'])
    expect(Object.keys(s).sort()).toEqual(['activeId', 'meId', 'people'])
    expect(JSON.parse(exportPeople()).kind).toBe('bazi-iching-people')
  })
  it("reads a saved 'my chart' with 'unspecified' as male", () => {
    store['bazi.myChart.v1'] = JSON.stringify({ gender: 'unspecified', birthYear: 1994, birth: '1994-04-15 09:31', pillars: { year: '甲戌', month: '戊辰', day: '辛未', hour: '癸巳' } })
    _resetMyChartCache()
    expect(getMyChart()?.gender).toBe('male')
    _resetMyChartCache()
  })
})

describe('time notes', () => {
  it("explains that sun time does not change Po's hour", () => {
    const n = timeNotes({ ...DEFAULT_FORM, date: '1994-04-15', time: '09:31' }, 'next-day')
    expect(n.solar?.text).toMatch(/does not change your reading/)
    expect(n.solar?.term).toMatch(/巳 Snake hour/)
    expect(n.zi?.text).toMatch(/does not affect/)
  })
  it('flags a birth where sun time changes the hour', () => {
    const n = timeNotes({ ...DEFAULT_FORM, date: '1994-04-15', time: '11:05' }, 'next-day')
    expect(n.solar?.text).toMatch(/your reading changes/)
    expect(n.solar?.text).not.toMatch(/\p{Script=Han}/u)
    expect(n.solar?.term).toMatch(/clock: .+ hour · sun: .+ hour/)
  })
})

describe('locked people', () => {
  it('cannot be edited, removed or overwritten by a file until unlocked', () => {
    const id = addPerson({ ...DEFAULT_FORM, name: 'Po', date: '1994-04-15' })
    setLocked(id, true)
    updatePerson(id, { ...DEFAULT_FORM, name: 'Changed', date: '2000-01-01' })
    expect(getPeople().people.find((p) => p.id === id)!.form.name).toBe('Po')
    removePerson(id)
    expect(getPeople().people.some((p) => p.id === id)).toBe(true)
    const file = JSON.parse(exportPeople())
    expect(file.people.find((p: { id: string }) => p.id === id).locked).toBe(true)
    file.people.find((p: { id: string }) => p.id === id).form.name = 'From file'
    importPeople(JSON.stringify(file))
    expect(getPeople().people.find((p) => p.id === id)!.form.name).toBe('Po')
    setLocked(id, false)
    updatePerson(id, { ...DEFAULT_FORM, name: 'Po Changed', date: '1994-04-15' })
    expect(getPeople().people.find((p) => p.id === id)!.form.name).toBe('Po Changed')
  })
})
