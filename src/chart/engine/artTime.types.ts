// The shapes of each art's birth-time choices, as types only, so the chart input can name them
// without importing artTime.ts, which itself computes charts.
import type { ZiHourRule } from '../../shared/settings.ts'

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
