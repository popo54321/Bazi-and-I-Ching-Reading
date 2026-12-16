// The person the Good days finder reads for: every art's own view of one birth chart.
import type { ChartResult } from '../../chart/engine/chart'
import type { SimplePillar } from '../../arts/bazi/pillars'
import type { StrengthResult } from '../../arts/bazi/strength'
import type { Branch } from '../../core/ganzhi'
import { thaiChart, type DayPlanet } from '../../arts/thai/thai'
import { westernChart, type WesternChart } from '../../arts/western/western'
import { nineStarChart, solarYearMonth, type NineStarChart } from '../../arts/ninestar/ninestar'
import { dateNumbers, type DateNumbers } from '../../arts/numerology/numerology'
import { vedicFromChart } from '../../arts/vedic/reading'
import { ziweiChart, type ZiweiChart } from '../../arts/ziwei/chart'
import { kuaProfile, yearBranchOf, type KuaProfile } from '../../arts/flyingstars/flyingstars'
import { chartForArt } from '../../chart/engine/artTime'
import type { YMD } from '../../core/time'
import { safe } from '../../core/text'

export interface GdPerson {
  name: string
  chart: ChartResult
  timeKnown: boolean
  birth: YMD
  pillars: SimplePillar[]
  strength: StrengthResult
  dayBranch: Branch
  /** Day branch as Korean Saju counts it, which can differ when its time choices differ from Bazi's. */
  sajuDayBranch: Branch
  yearBranch: Branch
  /** Year branch by the solar year (立春), as feng shui counts it. */
  solarYearBranch: string
  thaiPlanet?: DayPlanet
  western?: WesternChart
  nineStar?: NineStarChart
  numerology?: DateNumbers
  vedic?: { nak: number; moonSign: number }
  ziwei?: ZiweiChart | null
  kua?: KuaProfile
}

export function gdPerson(chart: ChartResult, name = 'you'): GdPerson {
  const { input } = chart
  const pillars: SimplePillar[] = chart.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
  const sy = solarYearMonth(chart.utcMillis).year
  const g = input.gender
  return {
    name,
    chart,
    timeKnown: !!input.time,
    birth: input.date,
    pillars,
    strength: chart.analysis.strength,
    dayBranch: pillars.find((p) => p.key === 'day')!.branch,
    sajuDayBranch: chartForArt(chart, 'saju').pillars.find((p) => p.key === 'day')!.branch,
    yearBranch: pillars.find((p) => p.key === 'year')!.branch,
    solarYearBranch: yearBranchOf(sy),
    thaiPlanet: safe(() => thaiChart(chart).weekday.planet),
    western: safe(() => westernChart(chart.utcMillis, { timeKnown: !!input.time, latitude: input.latitude, longitude: input.longitude })),
    nineStar: safe(() => nineStarChart(chart)),
    numerology: safe(() => dateNumbers(input.date)),
    vedic: safe(() => {
      const moon = vedicFromChart(chart).grahas[1]
      return { nak: moon.nak, moonSign: moon.sign }
    }),
    ziwei: safe(() => ziweiChart(chart)) ?? null,
    kua: g === 'male' || g === 'female' ? kuaProfile(sy, g) : undefined,
  }
}
