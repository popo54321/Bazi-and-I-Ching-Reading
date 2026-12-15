// The person Good days and Today read for: the one marked "me", or else the
// active person, with every art's view of their chart and their birth place.
import { useMemo } from 'react'
import { activePerson, personLabel, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { gdPerson } from './person'
import type { Place } from './types'

export function useGdPerson() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const p = s.people.find((x) => x.id === s.meId) ?? activePerson(s)
    if (!p) return null
    const { chart } = chartFor(p.form, zi)
    if (!chart) return null
    const name = personLabel(p, s.people.indexOf(p))
    const { latitude, longitude, timeZone, placeName } = chart.input
    const birthPlace: Place | null = latitude != null && longitude != null ? { name: placeName || 'birth place', latitude, longitude, timeZone } : null
    const birth = `${p.form.date}${chart.input.time ? ` ${p.form.time}` : ''}`
    return { person: gdPerson(chart, name), name, isMe: p.id === s.meId, birthPlace, birth }
  }, [s, zi])
}
