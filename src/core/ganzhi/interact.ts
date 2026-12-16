// How an outside pillar (a day, month, year or luck pillar) meets a natal chart, in Bazi's words
// (simplified characters: 天干冲, 六冲, 三会). Uses the shared pair finder and frame finder.
// Imports end in .ts so the plain-Node calendar script can load this file.

import { type Branch, type Pillar, type Stem, type TenGod, hiddenStems, parsePillar, tenGod } from './tables.ts'
import { type PairHit, type PairKind, PAIR_KINDS, findFrames, pairRelations } from './relations.ts'

export type PillarName = 'year' | 'month' | 'day' | 'hour'
export type NatalChart = Partial<Record<PillarName, Pillar>> & { day: Pillar }

/** Accepts e.g. { year: '庚午', month: '戊寅', day: '甲子', hour: '丙寅' }; hour optional. */
export function parseChart(input: Partial<Record<PillarName, string>>): NatalChart {
  if (!input.day) throw new Error('The chart needs at least the day pillar')
  const out: Partial<Record<PillarName, Pillar>> = {}
  for (const k of ['year', 'month', 'day', 'hour'] as PillarName[]) {
    const v = input[k]
    if (v) out[k] = parsePillar(v)
  }
  return out as NatalChart
}

export interface Relation {
  /** e.g. 'stem-combine', 'clash', 'three-harmony'. */
  type: string
  /** Chinese term. */
  zh: string
  /** Which natal pillar(s) it touches. */
  with: PillarName[]
  detail: string
  /** The characters involved, e.g. '甲–己' or '申子辰', so a view can word the relation in another language. */
  chars?: string
  /** The element formed, or the kind of punishment, as an English key ('Earth', 'bullying'). */
  note?: string
  /** Rough tone for display only: not a verdict. */
  tone: 'harmony' | 'tension' | 'mixed'
}

export interface DayInteraction {
  dayMaster: Stem
  stemTenGod: TenGod
  /** Ten Gods of the day branch's hidden stems, main qi first. */
  branchTenGods: { stem: Stem; tenGod: TenGod }[]
  relations: Relation[]
}

/** The Chinese pair order, then 伏吟 and 反吟. */
const KINDS: readonly PairKind[] = [...PAIR_KINDS, 'fu-yin', 'fan-yin']

/** Bazi's words for one pair hit, in the old key order (type, zh, with, detail, chars, note, tone). */
function pairRelation(h: PairHit, name: PillarName, p: Pillar): Relation {
  const chars = `${h.a}–${h.b}`
  const with_ = [name]
  switch (h.kind) {
    case 'stem-combine':
      return { type: 'stem-combine', zh: '天干合', with: with_, detail: `${chars} combine (${h.note})`, chars, note: h.note, tone: 'harmony' }
    case 'stem-clash':
      return { type: 'stem-clash', zh: '天干冲', with: with_, detail: `${chars} clash`, chars, tone: 'tension' }
    case 'six-combine':
      return { type: 'six-combine', zh: '六合', with: with_, detail: `${chars} combine (${h.note})`, chars, note: h.note, tone: 'harmony' }
    case 'clash':
      return { type: 'clash', zh: '六冲', with: with_, detail: `${chars} clash`, chars, tone: 'tension' }
    case 'harm':
      return { type: 'harm', zh: '六害', with: with_, detail: `${chars} harm`, chars, tone: 'tension' }
    case 'destruction':
      return { type: 'destruction', zh: '六破', with: with_, detail: `${chars} destruction`, chars, tone: 'tension' }
    case 'punishment':
      return { type: 'punishment', zh: '刑', with: with_, detail: `${chars} punishment (${h.note})`, chars, note: h.note, tone: 'tension' }
    case 'self-punishment':
      return { type: 'self-punishment', zh: '自刑', with: with_, detail: `${chars} self-punishment`, chars, tone: 'tension' }
    case 'fu-yin':
      return { type: 'fu-yin', zh: '伏吟', with: with_, detail: `Same pillar as your ${name} pillar (${p.stem}${p.branch})`, chars: `${p.stem}${p.branch}`, tone: 'mixed' }
    case 'fan-yin':
      return { type: 'fan-yin', zh: '反吟/天克地冲', with: with_, detail: `Stem and branch both clash your ${name} pillar`, chars: `${p.stem}${p.branch}`, tone: 'tension' }
    default:
      throw new Error(`Not a Bazi pair relation: ${h.kind}`)
  }
}

export function interact(day: Pillar, chart: NatalChart): DayInteraction {
  const dm = chart.day.stem
  const relations: Relation[] = []
  const natal = (['year', 'month', 'day', 'hour'] as PillarName[]).filter((k) => chart[k]).map((k) => [k, chart[k]!] as const)

  for (const [name, p] of natal) for (const h of pairRelations(day, p, KINDS)) relations.push(pairRelation(h, name, p))

  // The day's branch counts as there. A half frame needs the cardinal branch (子午卯酉), from the day or the chart, in most schools.
  const holders = (b: Branch) => natal.filter(([, p]) => p.branch === b).map(([n]) => n)
  for (const f of findFrames(holders, day.branch)) {
    const others = f.present.filter((b) => b !== day.branch).join('')
    if (f.kind === 'half-three-harmony') {
      relations.push({ type: 'half-three-harmony', zh: '半合', with: f.at.flat(), detail: `${day.branch}${others} half ${f.element} frame`, chars: `${day.branch}${others}`, note: f.element, tone: 'harmony' })
    } else {
      const trio = f.trio.join('')
      relations.push({ type: f.kind, zh: f.kind === 'three-harmony' ? '三合' : '三会', with: [...new Set(f.at.flat())], detail: `Completes ${trio} ${f.element} frame`, chars: trio, note: f.element, tone: 'harmony' })
    }
  }

  return {
    dayMaster: dm,
    stemTenGod: tenGod(dm, day.stem),
    branchTenGods: hiddenStems(day.branch).map((s) => ({ stem: s, tenGod: tenGod(dm, s) })),
    relations,
  }
}

/** Short one-line summary, e.g. "Direct Wealth · clashes day (子–午)". */
export function summarise(i: DayInteraction): string {
  const parts = [`${i.stemTenGod}/${i.branchTenGods[0].tenGod}`]
  for (const r of i.relations) parts.push(`${r.zh} ${r.with.join('+')}`)
  return parts.join(' · ')
}
