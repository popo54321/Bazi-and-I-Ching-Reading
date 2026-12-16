// How an outside pillar (a luck pillar, a year, a month or a day) acts on a natal chart.
// Used by the luck and annual tables, the reading and the good-day finder.
import { BRANCH_INFO, BRANCHES, STEMS, STEM_INFO, TEN_GOD_EN, tenGod, type Branch, type Element, type Stem, type TenGod, interact, type Relation } from '../../core/ganzhi/index.ts'
import type { PillarKey, SimplePillar } from './pillars.ts'
import type { StrengthResult } from './strength.ts'
import type { ReadingTone } from '../../core/tone/index.ts'

export type Verdict = ReadingTone

export interface FlowAssessment {
  stem: Stem
  branch: Branch
  stemTenGod: TenGod
  branchTenGod: TenGod
  stemElement: Element
  branchElement: Element
  relations: Relation[]
  score: number
  verdict: Verdict
  notes: string[]
}

export function assessPillar(stem: Stem, branch: Branch, natal: SimplePillar[], strength: StrengthResult): FlowAssessment {
  const day = natal.find((p) => p.key === 'day')!
  const dm = day.stem
  const chart = Object.fromEntries(natal.map((p) => [p.key, { stem: p.stem, branch: p.branch }])) as Record<PillarKey, { stem: Stem; branch: Branch }>
  const i = interact({ stem, branch }, chart as never)
  const sEl = STEM_INFO[stem].element
  const bEl = BRANCH_INFO[branch].element
  const notes: string[] = []
  let score = 0
  const weigh = (el: Element, w: number, what: string) => {
    if (strength.favourable.includes(el)) {
      score += w
      notes.push(`${what} ${el} is favourable`)
    } else if (strength.unfavourable.includes(el)) {
      score -= w
      notes.push(`${what} ${el} is unfavourable`)
    }
  }
  weigh(sEl, 1, 'Stem')
  // The branch carries the season's weight, so it counts a little more.
  weigh(bEl, 1.5, 'Branch')
  for (const r of i.relations) {
    const touchesDay = r.with.includes('day')
    if (r.type === 'clash') {
      score -= touchesDay ? 2 : 1
      notes.push(`clashes your ${r.with.join(' and ')} branch (${r.detail})`)
    } else if (r.type === 'fan-yin') {
      score -= 1
    } else if (r.tone === 'tension') {
      score -= touchesDay ? 1 : 0.5
    } else if (r.tone === 'harmony') {
      score += touchesDay ? 0.5 : 0.25
    }
  }
  const verdict: Verdict = score >= 1.5 ? 'favourable' : score <= -1.5 ? 'challenging' : 'mixed'
  return {
    stem,
    branch,
    stemTenGod: tenGod(dm, stem),
    branchTenGod: tenGod(dm, BRANCH_INFO[branch].hidden[0]),
    stemElement: sEl,
    branchElement: bEl,
    relations: i.relations,
    score: Math.round(score * 10) / 10,
    verdict,
    notes,
  }
}

/** Year pillar of a Gregorian year (counted from its Start of Spring). */
export function yearGanZhi(year: number): { stem: Stem; branch: Branch } {
  return { stem: STEMS[(((year - 4) % 10) + 10) % 10], branch: BRANCHES[(((year - 4) % 12) + 12) % 12] }
}

export interface FlowYear extends FlowAssessment {
  year: number
  age: number
}

export function flowYears(from: number, to: number, birthYear: number, natal: SimplePillar[], strength: StrengthResult): FlowYear[] {
  const out: FlowYear[] = []
  for (let y = from; y <= to; y++) {
    const { stem, branch } = yearGanZhi(y)
    out.push({ year: y, age: y - birthYear, ...assessPillar(stem, branch, natal, strength) })
  }
  return out
}

export const godLabel = (g: TenGod) => `${TEN_GOD_EN[g]} ${g}`
