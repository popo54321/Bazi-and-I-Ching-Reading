// The shapes of a 大六壬 cast (lessons, transmissions, the chart and its points), as types only,
// so the words can name them without importing daliuren.ts, which imports the words.
import type { Branch, Stem } from '../../core/ganzhi/index.ts'
import type { OracleTone } from '../../core/tone/index.ts'
import type { GeneralName, Kin, Method } from './terms.ts'

export type Rel = '下賊上' | '上剋下' | '比和' | '下生上' | '上生下'

export interface Lesson {
  n: 1 | 2 | 3 | 4
  /** The lower character: the day stem for lesson 1, otherwise an earth branch. */
  lower: Stem | Branch
  /** Earth position the upper sits over. */
  seat: Branch
  upper: Branch
  rel: Rel
}

export interface Transmission {
  branch: Branch
  /** Hidden stem from the day's ten-day week (遁干); none when the branch is void. */
  stem?: Stem
  general: GeneralName
  kin: Kin
  void: boolean
}

export interface Moment {
  year: number
  month: number
  day: number
  hour: number
  minute: number
}

export interface LiurenChart {
  day: { stem: Stem; branch: Branch }
  hour: Branch
  general: Branch
  daytime: boolean
  plate: Record<Branch, Branch>
  /** Heavenly general standing on each heaven branch. */
  generals: Record<Branch, GeneralName>
  lessons: Lesson[]
  method: Method
  /** Extra method names that also apply, such as 返吟 with 賊剋. */
  also: Method[]
  transmissions: [Transmission, Transmission, Transmission]
  voids: [Branch, Branch]
  label: string
  /** The 中氣 solar term that set the monthly general, for a board cast from a moment. */
  qi?: string
}

export type LrTone = OracleTone

export interface LrPoint {
  text: string
  weight: number
  /** Set on the point that describes a transmission: 0 start, 1 middle, 2 end. */
  stage?: 0 | 1 | 2
}
