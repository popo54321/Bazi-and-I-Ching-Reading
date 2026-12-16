// "My chart": the chart the user marks as their own, shared with the calendar,
// the good-day finder and the reading. Kept in localStorage.
import { isBranch, isStem, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import { analyseChart, type ChartAnalysis } from './analysis.ts'
import type { PillarKey, SimplePillar } from './pillars.ts'
import { KEYS, createStore, readJson, remove, useStore, writeJson } from '../../core/store/index.ts'

export interface MyChart {
  name?: string
  gender: 'male' | 'female'
  birthYear: number
  /** "YYYY-MM-DD HH:MM" as entered, for display. */
  birth: string
  pillars: { year: string; month: string; day: string; hour: string | null }
}

let cache: MyChart | null | undefined

function read(): MyChart | null {
  if (cache !== undefined) return cache
  const c = readJson<MyChart | null>(KEYS.myChart, null)
  // Charts saved before gender became male or female only: 'unspecified' or missing reads as male.
  cache = c && typeof c === 'object' ? { ...c, gender: c.gender === 'female' ? 'female' : 'male' } : null
  return cache ?? null
}

const store = createStore(read)

export function setMyChart(c: MyChart | null): void {
  cache = c
  if (c) writeJson(KEYS.myChart, c)
  else remove(KEYS.myChart)
  store.notify()
}

export function getMyChart(): MyChart | null {
  return read()
}

export function useMyChart(): MyChart | null {
  return useStore(store, () => null)
}

export function myChartPillars(c: MyChart): SimplePillar[] {
  const out: SimplePillar[] = []
  for (const key of ['year', 'month', 'day', 'hour'] as PillarKey[]) {
    const gz = c.pillars[key]
    if (!gz) continue
    const [s, b] = [...gz]
    if (isStem(s) && isBranch(b)) out.push({ key, stem: s as Stem, branch: b as Branch })
  }
  return out
}

export function myChartText(c: MyChart): string {
  return [c.pillars.year, c.pillars.month, c.pillars.day, c.pillars.hour].filter(Boolean).join(' ')
}

export function analyseMyChart(c: MyChart): { pillars: SimplePillar[]; analysis: ChartAnalysis } {
  const pillars = myChartPillars(c)
  return { pillars, analysis: analyseChart(pillars, { gender: c.gender, birthYear: c.birthYear }) }
}

/** For tests. */
export function _resetMyChartCache(): void {
  cache = undefined
}
