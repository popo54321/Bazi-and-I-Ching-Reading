// The shapes of 대운 and 세운, as types only, so the chart's types can name them without
// importing daeun.ts.
import type { Verdict } from '../bazi/flow.ts'
import type { Branch, Stem, TenGod } from '../../core/ganzhi/index.ts'
import type { FlowLink } from './relations.ts'
import type { Samjae, Shinsal12 } from './sinsal.ts'

export interface DaeunPillar {
  index: number
  stem: Stem
  branch: Branch
  stemGod: TenGod
  branchGod: TenGod
  stage: string
  byYear: Shinsal12
  startYear: number
  endYear: number
  /** 만 나이 at the start (대운수 + 10 per step). */
  ageMan: number
  /** 세는나이 in the start year. */
  ageKorean: number
  verdict: Verdict
  relations: string[]
  links: FlowLink[]
}

export interface Daeun {
  forward: boolean
  daeunsu: number
  startDate: { year: number; month: number; day: number }
  pillars: DaeunPillar[]
}

export interface SeunYear {
  year: number
  stem: Stem
  branch: Branch
  stemGod: TenGod
  branchGod: TenGod
  stage: string
  byYear: Shinsal12
  byDay: Shinsal12
  samjae: Samjae | null
  verdict: Verdict
  relations: string[]
  links: FlowLink[]
  ageKorean: number
}
