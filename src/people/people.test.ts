import { beforeEach, describe, expect, it } from 'vitest'
import { _resetPeopleCache, addPerson, exportPeople, getPeople, importPeople, removePerson, setMe, updatePerson } from './people'
import { timeNotes } from './personChart'
import { DEFAULT_FORM } from '../chart/formState'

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

describe('time notes', () => {
  it("explains that sun time does not change Po's hour", () => {
    const n = timeNotes({ ...DEFAULT_FORM, date: '1994-04-15', time: '09:31' }, 'next-day')
    expect(n.solar).toMatch(/does not change the chart/)
    expect(n.zi).toMatch(/does not affect/)
  })
  it('flags a birth where sun time changes the hour', () => {
    const n = timeNotes({ ...DEFAULT_FORM, date: '1994-04-15', time: '11:05' }, 'next-day')
    expect(n.solar).toMatch(/This changes the chart/)
  })
})
