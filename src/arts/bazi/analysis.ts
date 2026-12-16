// Deeper chart analysis shared by the chart page and the Claude export: Ten Gods proportions,
// Day Master strength, favourable elements, symbolic stars, interactions inside the natal chart,
// Kong Wang and the Ming Gua (life trigram). Pure functions of the pillars, so the export can
// rebuild them from text. Each part is in its own file (strength.ts, stars.ts, natal.ts,
// mingGua.ts, pattern.ts); the palaces are in palaces.ts.
import { TEN_GOD_EN, type Branch, type Element, type Stem, type TenGod } from '../../core/ganzhi/index.ts'
import type { PillarKey, SimplePillar } from './pillars.ts'
import { type Structure, type Score, weightedPoints, type StrengthResult, dayMasterStrength } from './strength.ts'
import { type StarHit, symbolicStars, kongWang } from './stars.ts'
import { type NatalRelation, natalInteractions } from './natal.ts'
import { type MingGua, mingGua, yearOfPillar } from './mingGua.ts'
import { type Pattern, chartPattern } from './pattern.ts'

// ---------- Everything together ----------

export interface ChartAnalysis {
  scheme: string
  totalPoints: number
  tenGods: (Score<TenGod> & { en: string })[]
  structures: Score<Structure>[]
  elements: Score<Element>[]
  strength: StrengthResult
  pattern: Pattern
  stars: StarHit[]
  kongWang: { byDay: [Branch, Branch]; byYear: [Branch, Branch]; hits: { pillar: PillarKey; branch: Branch; by: 'day' | 'year' }[] }
  interactions: NatalRelation[]
  selfSitting: { pillar: PillarKey; stage: string }[]
  mingGua?: MingGua
}

export function analyseChart(pillars: SimplePillar[], opts: { gender?: 'male' | 'female'; birthYear?: number; lifeStage?: (s: Stem, b: Branch) => string } = {}): ChartAnalysis {
  const w = weightedPoints(pillars)
  const day = pillars.find((p) => p.key === 'day')!
  const year = pillars.find((p) => p.key === 'year')!
  const byDay = kongWang(day.stem, day.branch)
  const byYear = kongWang(year.stem, year.branch)
  const hits: ChartAnalysis['kongWang']['hits'] = []
  for (const p of pillars) {
    if (p.key !== 'day' && byDay.includes(p.branch)) hits.push({ pillar: p.key, branch: p.branch, by: 'day' })
    if (p.key !== 'year' && byYear.includes(p.branch)) hits.push({ pillar: p.key, branch: p.branch, by: 'year' })
  }
  let gua: MingGua | undefined
  if (opts.birthYear) gua = mingGua(yearOfPillar(year.stem, year.branch, opts.birthYear), opts.gender === 'female' ? 'female' : 'male')
  return {
    scheme: 'Stems 10 points each; each branch 10 points shared by its hidden stems (6/3/1, 7/3 or 10); month branch doubled.',
    totalPoints: w.total,
    tenGods: w.tenGods.map((g) => ({ ...g, en: TEN_GOD_EN[g.key] })),
    structures: w.structures,
    elements: w.elements,
    strength: dayMasterStrength(pillars),
    pattern: chartPattern(pillars),
    stars: symbolicStars(pillars),
    kongWang: { byDay, byYear, hits },
    interactions: natalInteractions(pillars),
    selfSitting: opts.lifeStage ? pillars.map((p) => ({ pillar: p.key, stage: opts.lifeStage!(p.stem, p.branch) })) : [],
    mingGua: gua,
  }
}
