// Days of a month in numerology: the Universal Day and, for a person, the Personal Day.
import { ageOn, cycleAt, inFamily, personalDay, single, universalDay, type CycleNumber, type DateNumbers, type YMD } from './numerology.ts'
import { daysInMonth } from '../../core/time/index.ts'

export type DayFeel = 'mine' | 'good' | 'test' | 'neutral'

export interface NumDay {
  date: YMD
  ud: CycleNumber
  pd?: CycleNumber
  feel: DayFeel
}

/** Personal Day against the Life Path: the same number, the same family, or the current challenge. */
export function dayFeel(pd: number, lifePath: number, challenge: number): DayFeel {
  if (pd === single(lifePath)) return 'mine'
  if (challenge > 0 && pd === challenge) return 'test'
  return inFamily(pd, lifePath) ? 'good' : 'neutral'
}

export function numerologyMonth(year: number, month: number, me?: { birth: YMD; date: DateNumbers }): NumDay[] {
  const n = daysInMonth(year, month)
  return Array.from({ length: n }, (_, k) => {
    const date = { year, month, day: k + 1 }
    const ud = universalDay(year, month, k + 1)
    if (!me) return { date, ud, feel: 'neutral' as const }
    const pd = personalDay(me.birth, year, month, k + 1)
    const ch = me.date.challenges[cycleAt(me.date.challenges, ageOn(me.birth, date))].number.value
    return { date, ud, pd, feel: dayFeel(pd.value, me.date.lifePath.value, ch) }
  })
}
