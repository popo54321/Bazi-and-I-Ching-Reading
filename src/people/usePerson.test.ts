import { describe, expect, it } from 'vitest'
import { DEFAULT_FORM } from '../chart/formState.ts'
import { gdPerson } from '../calendar/gooddays/person.ts'
import type { PeopleState, Person } from './people.ts'
import { chartFor } from './personChart.ts'
import { personFor, personResult, viewsOf } from './usePerson.ts'

const person = (id: string, form: Partial<Person['form']>): Person => ({ id, form: { ...DEFAULT_FORM, ...form }, updated: '2026-12-16T00:00:00Z' })
const po = person('po', { name: 'Po', date: '1990-02-04', time: '04:30', timeUnknown: false, place: { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok', country: 'Thailand' } })
const noName = person('x', { name: '', date: '1987-07-21', time: '12:00', timeUnknown: true })
const broken = person('b', { name: 'Broken', date: '' })
const s: PeopleState = { people: [po, noName, broken], activeId: 'po', meId: 'po' }

describe('personFor', () => {
  it('gives the chart, birth place and every art view the old Good days hook gave', () => {
    const r = personFor(s, po, 'next-day')
    expect(r.view).not.toBeNull()
    const v = r.view!
    expect(v).toMatchObject({ name: 'Po', index: 0, isMe: true, birth: '1990-02-04 04:30' })
    expect(v.birthPlace?.latitude).toBe(13.75)
    expect(v.views.name).toBe('Po')
    expect(v.views.dayBranch).toBe(gdPerson(v.chart, 'Po').dayBranch)
    // Worked out once per chart.
    expect(v.views).toBe(v.views)
    expect(viewsOf(v.chart, 'Po')).toBe(v.views)
  })

  it('labels a person with no name by place in the list, in English, and leaves out an unknown time', () => {
    const v = personFor(s, noName, 'next-day').view!
    expect(v.name).toBe('Person 2')
    expect(v.isMe).toBe(false)
    expect(v.birth).toBe('1987-07-21')
  })

  it('keeps the error when the birth details give no chart', () => {
    const r = personResult(s, broken, chartFor(broken.form, 'next-day'))
    expect(r.view).toBeNull()
    expect(r.chart).toBeUndefined()
    expect(r.name).toBe('Broken')
    expect(typeof r.error).toBe('string')
  })
})
