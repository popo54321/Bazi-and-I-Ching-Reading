// Korean Saju's 대운 (大運, ten-year luck) and 세운 (歲運, the year's pillar): how each outside
// pillar meets the chart, judged against the 용신 and 희신 (via shared/flow.ts), with its 십성,
// 12운성, 신살, relations and, for a year, 삼재. chart.ts builds the 대운 list with daeunOf.
import type { ChartResult } from '../../chart/engine/chart'
import { lifeStage } from '../../chart/engine/chart'
import type { SimplePillar } from '../../shared/analysis'
import { assessPillar, yearGanZhi, type Verdict } from '../../shared/flow'
import { STEM_INFO, tenGod, type Branch, type Stem, type TenGod } from '../../core/ganzhi'
import type { SajuChart, Yongsin } from './chart'
import { JIJANGGAN, mainQi } from './korean'
import { flowLinks, flowRelations, type FlowLink } from './relations'
import { samjaeOf, shinsal12, type Samjae, type Shinsal12 } from './sinsal'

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

/** A period is only called helpful when it brings the 용신 or 희신 itself, not just combinations. */
function capVerdict(v: Verdict, stem: Stem, branch: Branch, y: Yongsin): Verdict {
  const good = [y.yongsin, y.huisin]
  const brings = good.includes(STEM_INFO[stem].element) || good.includes(STEM_INFO[JIJANGGAN[branch][JIJANGGAN[branch].length - 1].stem].element)
  return v === 'favourable' && !brings ? 'mixed' : v
}

/** The 대운 list: the shared engine's luck pillars with 대운수, ages and verdicts in Saju's terms. */
export function daeunOf(base: ChartResult, simple: SimplePillar[], yong: Yongsin): Daeun {
  const dm = base.dayMaster.stem
  const year = simple.find((p) => p.key === 'year')!
  const sa = base.luck.startAfter
  const daeunsu = Math.max(1, Math.round(sa.years + sa.months / 12 + sa.days / 365))
  const y = base.input.date.year
  const pseudo = { ...base.analysis.strength, favourable: [yong.yongsin, yong.huisin], unfavourable: [yong.gisin, yong.gusin] }
  return {
    forward: base.luck.forward,
    daeunsu,
    startDate: base.luck.startDate,
    pillars: base.luck.pillars.map((l, i) => {
      const a = assessPillar(l.stem, l.branch, simple, pseudo)
      return {
        index: l.index,
        stem: l.stem,
        branch: l.branch,
        stemGod: l.stemTenGod,
        branchGod: tenGod(dm, mainQi(l.branch)),
        stage: lifeStage(dm, l.branch),
        byYear: shinsal12(year.branch, l.branch),
        startYear: l.startYear,
        endYear: l.endYear,
        ageMan: daeunsu + 10 * i,
        ageKorean: l.startYear - y + 1,
        verdict: capVerdict(a.verdict, l.stem, l.branch, yong),
        relations: flowRelations(l.branch, a.relations, simple),
        links: flowLinks(l.branch, a.relations, simple),
      }
    }),
  }
}

/** 세운 (歲運): how a calendar year's pillar meets the chart. Years turn at 입춘 in saju. */
export function seun(c: SajuChart, from: number, count: number): SeunYear[] {
  const simple: SimplePillar[] = c.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
  const y0 = c.base.input.date.year
  const yearB = c.pillars.find((p) => p.key === 'year')!.branch
  const dayB = c.pillars.find((p) => p.key === 'day')!.branch
  const pseudo = { ...c.base.analysis.strength, favourable: [c.yongsin.yongsin, c.yongsin.huisin], unfavourable: [c.yongsin.gisin, c.yongsin.gusin] }
  const out: SeunYear[] = []
  for (let y = from; y < from + count; y++) {
    const { stem, branch } = yearGanZhi(y)
    const a = assessPillar(stem, branch, simple, pseudo)
    out.push({
      year: y,
      stem,
      branch,
      stemGod: tenGod(c.dm, stem),
      branchGod: tenGod(c.dm, mainQi(branch)),
      stage: lifeStage(c.dm, branch),
      byYear: shinsal12(yearB, branch),
      byDay: shinsal12(dayB, branch),
      samjae: samjaeOf(yearB, branch),
      verdict: capVerdict(a.verdict, stem, branch, c.yongsin),
      relations: flowRelations(branch, a.relations, simple),
      links: flowLinks(branch, a.relations, simple),
      ageKorean: y - y0 + 1,
    })
  }
  return out
}
