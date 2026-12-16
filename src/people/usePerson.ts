// The person a page reads for: the one chosen in the header, with their birth chart, their birth
// place and every art's view of that chart. Pages that need a second person (Compatibility,
// Export) build it with `personFor`, the same steps without React.
import { useMemo } from 'react'
import type { ChartResult } from '../chart/engine/chart.ts'
import { gdPerson, type GdPerson } from '../calendar/gooddays/person.ts'
import type { Place } from '../core/time/index.ts'
import { useZiHourRule, type ZiHourRule } from '../shared/settings.ts'
import { activePerson, personLabel, usePeople, type PeopleState, type Person } from './people.ts'
import { birthPlace, chartFor } from './personChart.ts'

/** A person whose birth details give a chart. */
export interface PersonView {
  person: Person
  /** Where the person sits in the saved list, for "Person 2" labels. */
  index: number
  /** `personLabel(person, index)`: the name, or "Person 2". English, so text for an AI chat stays English. */
  name: string
  /** The person marked as "me". */
  isMe: boolean
  chart: ChartResult
  birthPlace: Place | null
  /** "1990-02-01 08:30", or the date alone when the birth time is unknown. */
  birth: string
  /** Every art's view of the chart (the Good days person), worked out on first use and kept per chart. */
  readonly views: GdPerson
}

/** A person and their chart, or the reason the birth details give no chart. */
export interface PersonResult {
  /** Everyone saved, as read for this result. */
  people: PeopleState
  person: Person
  index: number
  name: string
  isMe: boolean
  chart?: ChartResult
  error?: string
  /** Set when there is a chart. */
  view: PersonView | null
}

const viewCache = new WeakMap<ChartResult, Map<string, GdPerson>>()

/** Every art's view of a chart, worked out once per chart and name. */
export function viewsOf(chart: ChartResult, name: string): GdPerson {
  let byName = viewCache.get(chart)
  if (!byName) viewCache.set(chart, (byName = new Map()))
  let v = byName.get(name)
  if (!v) byName.set(name, (v = gdPerson(chart, name)))
  return v
}

/** Builds the result from a chart already worked out for `p`. */
export function personResult(s: PeopleState, p: Person, result: { chart?: ChartResult; error?: string }): PersonResult {
  const index = s.people.indexOf(p)
  const name = personLabel(p, index)
  const isMe = p.id === s.meId
  const { chart, error } = result
  if (!chart) return { people: s, person: p, index, name, isMe, error, view: null }
  const view: PersonView = {
    person: p,
    index,
    name,
    isMe,
    chart,
    birthPlace: birthPlace(chart),
    birth: `${p.form.date}${chart.input.time ? ` ${p.form.time}` : ''}`,
    get views() {
      return viewsOf(chart, name)
    },
  }
  return { people: s, person: p, index, name, isMe, chart, view }
}

/** Any saved person with their chart: the second person on Compatibility and Export. */
export function personFor(s: PeopleState, p: Person, zi: ZiHourRule): PersonResult {
  return personResult(s, p, chartFor(p.form, zi))
}

/** The person chosen in the header, without working out a chart: for pages that only need the birth details. */
export function useActivePerson(): { people: PeopleState; person: Person } {
  const people = usePeople()
  return { people, person: activePerson(people) }
}

/** The person chosen in the header, with their chart or the reason there is none. */
export function usePersonChart(): PersonResult {
  const { people: s, person: p } = useActivePerson()
  const [zi] = useZiHourRule()
  const result = useMemo(() => chartFor(p.form, zi), [p.form, zi])
  return useMemo(() => personResult(s, p, result), [s, p, result])
}

/** The person chosen in the header, or null when their birth details give no chart. */
export function usePerson(): PersonView | null {
  return usePersonChart().view
}
