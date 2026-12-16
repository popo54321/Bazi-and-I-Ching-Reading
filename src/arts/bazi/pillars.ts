// The four pillars as the Bazi analysis takes them: the pillar's place and its stem and branch.
import { type Branch, type Stem } from '../../core/ganzhi/index.ts'

export type PillarKey = 'year' | 'month' | 'day' | 'hour'
export interface SimplePillar {
  key: PillarKey
  stem: Stem
  branch: Branch
}
