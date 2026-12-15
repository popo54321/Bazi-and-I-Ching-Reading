// Calendar helpers on top of the shared stem/branch tables.
import { BRANCH_INFO, type Branch, type Element, STEM_INFO, type Stem, splitGanZhi } from '../shared/ganzhi.ts'

export { BRANCHES, STEMS, TEN_GOD_EN, tenGod } from '../shared/ganzhi.ts'
export type { Branch, Element, Stem, TenGod } from '../shared/ganzhi.ts'

export interface Pillar {
  stem: Stem
  branch: Branch
}

export const stemElement = (s: Stem): Element => STEM_INFO[s].element
export const hiddenStems = (b: Branch): Stem[] => BRANCH_INFO[b].hidden

/** Parse "甲子" into a pillar. */
export function parsePillar(text: string): Pillar {
  const t = text.trim()
  if ([...t].length !== 2) throw new Error(`A pillar must be two characters (stem + branch), got "${text}"`)
  return splitGanZhi(t)
}

export const pillarText = (p: Pillar): string => p.stem + p.branch

export function describePillar(p: Pillar): string {
  const s = STEM_INFO[p.stem]
  const b = BRANCH_INFO[p.branch]
  return `${s.pinyin} ${b.pinyin} (${s.polarity} ${s.element} ${b.animal})`
}

const STEM_LIST = Object.keys(STEM_INFO) as Stem[]
export const stemIndex = (s: Stem): number => STEM_LIST.indexOf(s)
