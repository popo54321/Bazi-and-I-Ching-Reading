// How each art counts the birth time. Bazi's own choices (sun time, the 23:00 rule) stay on the
// chart input; Korean Saju and Zi Wei can follow them or set their own, and Thai astrology chooses
// when the birth day starts. Arts that read the exact moment or the date (Western, Hindu, Nine Star
// Ki, feng shui, numerology) have nothing to choose.
import { computeChart, type ChartInput, type ChartResult, type ZiHourRule } from './chart'

export type SolarChoice = 'bazi' | 'on' | 'off'
export type ZiChoice = 'bazi' | ZiHourRule
/** When the Thai birth day starts: 06:00 (the textbook), sunrise at the birth place, or midnight. */
export type ThaiDayStart = 'six' | 'sunrise' | 'midnight'

export interface ArtTime {
  sajuSolar: SolarChoice
  sajuZi: ZiChoice
  ziweiSolar: SolarChoice
  ziweiZi: ZiChoice
  thaiDayStart: ThaiDayStart
}

/** The defaults keep every art as it was before these choices existed. */
export const DEFAULT_ART_TIME: ArtTime = { sajuSolar: 'bazi', sajuZi: 'bazi', ziweiSolar: 'bazi', ziweiZi: 'bazi', thaiDayStart: 'six' }

export function artTimeOf(input: Pick<ChartInput, 'artTime'>): ArtTime {
  return { ...DEFAULT_ART_TIME, ...input.artTime }
}

/** The sun-time and 23:00 choices an art ends up with, after "same as Bazi" is resolved. */
export function resolvedTime(input: ChartInput, art: 'saju' | 'ziwei'): { useTrueSolarTime: boolean; ziHourRule: ZiHourRule } {
  const t = artTimeOf(input)
  const solar = art === 'saju' ? t.sajuSolar : t.ziweiSolar
  const zi = art === 'saju' ? t.sajuZi : t.ziweiZi
  return {
    useTrueSolarTime: solar === 'bazi' ? input.useTrueSolarTime : solar === 'on',
    ziHourRule: zi === 'bazi' ? input.ziHourRule : zi,
  }
}

const cache = new WeakMap<ChartResult, Partial<Record<'saju' | 'ziwei', ChartResult>>>()

/**
 * The chart as Korean Saju or Zi Wei counts it. When the art follows Bazi (the default), this is
 * the Bazi chart itself; otherwise the pillars are worked out again with the art's own choices.
 */
export function chartForArt(base: ChartResult, art: 'saju' | 'ziwei'): ChartResult {
  const want = resolvedTime(base.input, art)
  if (want.useTrueSolarTime === base.input.useTrueSolarTime && want.ziHourRule === base.input.ziHourRule) return base
  const hit = cache.get(base)?.[art]
  if (hit) return hit
  const c = computeChart({ ...base.input, ...want })
  cache.set(base, { ...cache.get(base), [art]: c })
  return c
}
