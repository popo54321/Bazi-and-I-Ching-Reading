// Gathers each art's lucky colours and numbers for one person, and for one day,
// in the registry's lucky order (ORDER.lucky). Each art's rule is in its own lucky.ts (src/arts/<id>/).
import type { ChartResult } from '../chart/engine/chart.ts'
import { gdPerson, type GdPerson } from '../calendar/gooddays/person.ts'
import { ARTS, ORDER } from '../arts/registry.ts'
import type { ArtLuck } from './lucky.ts'

export function personLuck(chart: ChartResult): ArtLuck[] {
  const p = gdPerson(chart)
  return ORDER.lucky.map((id) => ARTS[id].lucky?.person?.(p) ?? null).filter((x): x is ArtLuck => !!x)
}

/**
 * Today’s colours. With a person, every art is counted for them: their own ทักษา against today’s
 * planet, today’s Chinese element against their chart, today’s Hindu planet against their houses,
 * and their personal day number. With no one chosen, the general colours of the day are shown.
 */
export function dayLuck(date: { year: number; month: number; day: number }, weekday: number, person: GdPerson | null): ArtLuck[] {
  return ORDER.lucky.map((id) => ARTS[id].lucky?.day?.(date, weekday, person) ?? null).filter((x): x is ArtLuck => !!x)
}
