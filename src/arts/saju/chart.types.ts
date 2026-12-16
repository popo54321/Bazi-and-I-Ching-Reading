// The shapes of a Saju chart (pillars, 사령, strength, 용신), as types only, so daeun.ts can
// name them without importing chart.ts, which imports daeun.ts.
import type { ChartResult } from '../../chart/engine/chart.ts'
import type { Structure } from '../bazi/strength.ts'
import type { PillarKey } from '../bazi/pillars.ts'
import type { Branch, Element, Stem, TenGod } from '../../core/ganzhi/index.ts'
import type { Daeun } from './daeun.types.ts'
import type { HiddenKo } from './korean.ts'
import type { SajuRelation } from './relations.ts'
import type { ShinsalHit, Shinsal12 } from './sinsal.ts'

export interface SajuPillar {
  key: PillarKey
  stem: Stem
  branch: Branch
  /** null for the day stem (일간 itself). */
  stemGod: TenGod | null
  /** Ten god of the branch's 정기. */
  branchGod: TenGod
  hidden: (HiddenKo & { god: TenGod })[]
  /** 12운성 of the day stem in this branch (봉법). */
  stage: string
  /** 12운성 of the pillar's own stem in its branch (거법, 자좌). */
  selfStage: string
  naYin: string
  byYear: Shinsal12
  byDay: Shinsal12
}

export interface Saryeong {
  stem: Stem
  role: HiddenKo['role']
  /** Days since the month's opening solar term. */
  day: number
  term: string
}

export type StrengthKo = '극신강' | '신강' | '중화' | '신약' | '극신약'

export interface Yongsin {
  eokbu: Element
  eokbuWhy: string
  johu: Stem[]
  johuWhy: string
  /** Which method decides the final 용신. */
  method: '억부' | '조후'
  yongsin: Element
  huisin: Element
  gisin: Element
  gusin: Element
  hansin: Element
  reasoning: string[]
}

export interface SajuChart {
  base: ChartResult
  gender: ChartResult['input']['gender']
  pillars: SajuPillar[]
  dm: Stem
  saryeong: Saryeong | null
  elements: { element: Element; count: number; percent: number }[]
  groups: { key: Structure; percent: number }[]
  strength: {
    ko: StrengthKo
    hanja: string
    supportPercent: number
    deukryeong: boolean
    deukji: boolean
    deuksi: boolean | null
    deukse: { support: number; of: number; yes: boolean }
    reasoning: string[]
  }
  yongsin: Yongsin
  relations: SajuRelation[]
  shinsal: ShinsalHit[]
  gongmang: { byDay: [Branch, Branch]; byYear: [Branch, Branch]; hits: { pillar: PillarKey; branch: Branch; by: 'day' | 'year' }[] }
  daeun: Daeun
  samjaeBranches: [Branch, Branch, Branch]
}
