// Stem and branch relation tables and the one pair finder (docs/architecture.md, PR 3).
// Tables follow common Bazi teaching; schools differ on a few details.
// Each art keeps its own labels and output order: it asks for the kinds it wants, in its order,
// and words the hits itself (interact.ts here, shared/analysis.ts, arts/saju/relations.ts).
// Imports end in .ts so the plain-Node calendar script can load this file.

import type { Branch, Pillar } from './tables.ts'

export const pairKey = (a: string, b: string) => [a, b].sort().join('')
const pairs = (list: [string, string, string?][]) => new Map(list.map(([a, b, note]) => [pairKey(a, b), note ?? '']))
const pairSet = (xs: string[]) => new Set(xs.map((x) => pairKey(x[0], x[1])))

export const STEM_COMBINE = pairs([['甲', '己', 'Earth'], ['乙', '庚', 'Metal'], ['丙', '辛', 'Water'], ['丁', '壬', 'Wood'], ['戊', '癸', 'Fire']])
export const STEM_CLASH = pairs([['甲', '庚'], ['乙', '辛'], ['丙', '壬'], ['丁', '癸']])

export const SIX_COMBINE = pairs([['子', '丑', 'Earth'], ['寅', '亥', 'Wood'], ['卯', '戌', 'Fire'], ['辰', '酉', 'Metal'], ['巳', '申', 'Water'], ['午', '未', 'Fire/Earth']])
export const SIX_CLASH = pairs([['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']])
export const SIX_HARM = pairs([['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']])
export const DESTRUCTION = pairs([['子', '酉'], ['卯', '午'], ['辰', '丑'], ['未', '戌'], ['寅', '亥'], ['巳', '申']])
export const PUNISHMENT = pairs([
  ['寅', '巳', 'ungrateful'], ['巳', '申', 'ungrateful'], ['寅', '申', 'ungrateful'],
  ['丑', '戌', 'bullying'], ['戌', '未', 'bullying'], ['丑', '未', 'bullying'],
  ['子', '卯', 'rude'],
])
export const SELF_PUNISH = new Set(['辰', '午', '酉', '亥'])
/** 원진 (怨嗔), counted in Korean saju. */
export const WONJIN = pairSet(['子未', '丑午', '寅酉', '卯申', '辰亥', '巳戌'])
/** 귀문관 (鬼門關), counted in Korean saju. */
export const GWIMUN = pairSet(['子酉', '丑午', '寅未', '卯申', '辰亥', '巳戌'])

export const THREE_HARMONY: [Branch[], string][] = [
  [['申', '子', '辰'], 'Water'], [['亥', '卯', '未'], 'Wood'], [['寅', '午', '戌'], 'Fire'], [['巳', '酉', '丑'], 'Metal'],
]
export const DIRECTIONAL: [Branch[], string][] = [
  [['寅', '卯', '辰'], 'Wood'], [['巳', '午', '未'], 'Fire'], [['申', '酉', '戌'], 'Metal'], [['亥', '子', '丑'], 'Water'],
]
export const FULL_PUNISHMENT: Branch[][] = [['寅', '巳', '申'], ['丑', '戌', '未']]

// ---------- Pairs ----------

export type PairKind =
  | 'stem-combine'
  | 'stem-clash'
  | 'six-combine'
  | 'clash'
  | 'harm'
  | 'destruction'
  | 'punishment'
  | 'self-punishment'
  | 'wonjin'
  | 'gwimun'
  /** Both pillars the same. */
  | 'fu-yin'
  /** Stem and branch both clash. */
  | 'fan-yin'

export interface PairHit {
  kind: PairKind
  /** The two characters compared, in the order given: stems for stem kinds, branches for branch kinds, whole pillars for fu-yin and fan-yin. */
  a: string
  b: string
  /** The element formed (combinations) or the kind of punishment ('ungrateful', 'bullying', 'rude'). */
  note?: string
}

/** The Chinese order: stems, then combine, clash, harm, destruction and punishment of the branches. */
export const PAIR_KINDS: readonly PairKind[] = ['stem-combine', 'stem-clash', 'six-combine', 'clash', 'harm', 'destruction', 'punishment', 'self-punishment']

const NOTED = new Set<PairKind>(['stem-combine', 'six-combine', 'punishment'])
const TABLE: Partial<Record<PairKind, Map<string, string> | Set<string>>> = {
  'stem-combine': STEM_COMBINE,
  'stem-clash': STEM_CLASH,
  'six-combine': SIX_COMBINE,
  clash: SIX_CLASH,
  harm: SIX_HARM,
  destruction: DESTRUCTION,
  punishment: PUNISHMENT,
  wonjin: WONJIN,
  gwimun: GWIMUN,
}

function pairHit(kind: PairKind, a: Pillar, b: Pillar): PairHit | null {
  if (kind === 'fu-yin') return a.stem === b.stem && a.branch === b.branch ? { kind, a: a.stem + a.branch, b: b.stem + b.branch } : null
  if (kind === 'fan-yin') return STEM_CLASH.has(pairKey(a.stem, b.stem)) && SIX_CLASH.has(pairKey(a.branch, b.branch)) ? { kind, a: a.stem + a.branch, b: b.stem + b.branch } : null
  const onStem = kind === 'stem-combine' || kind === 'stem-clash'
  const x = onStem ? a.stem : a.branch
  const y = onStem ? b.stem : b.branch
  if (kind === 'self-punishment') return x === y && SELF_PUNISH.has(x) ? { kind, a: x, b: y } : null
  const table = TABLE[kind]!
  const k = pairKey(x, y)
  if (!table.has(k)) return null
  return NOTED.has(kind) ? { kind, a: x, b: y, note: (table as Map<string, string>).get(k) } : { kind, a: x, b: y }
}

/** The relations between two pillars, in the order of `kinds`. */
export function pairRelations(a: Pillar, b: Pillar, kinds: readonly PairKind[] = PAIR_KINDS): PairHit[] {
  const out: PairHit[] = []
  for (const kind of kinds) {
    const hit = pairHit(kind, a, b)
    if (hit) out.push(hit)
  }
  return out
}

/** Every relation between two pillars of one chart: each pair once (earlier pillar first), then the kinds in order. */
export function chartPairs<P extends Pillar>(pillars: readonly P[], kinds: readonly PairKind[] = PAIR_KINDS): { a: P; b: P; i: number; j: number; hit: PairHit }[] {
  const out: { a: P; b: P; i: number; j: number; hit: PairHit }[] = []
  for (let i = 0; i < pillars.length; i++)
    for (let j = i + 1; j < pillars.length; j++) for (const hit of pairRelations(pillars[i], pillars[j], kinds)) out.push({ a: pillars[i], b: pillars[j], i, j, hit })
  return out
}

// ---------- Frames of three ----------

export interface FrameHit<K> {
  kind: 'three-harmony' | 'directional' | 'half-three-harmony'
  trio: Branch[]
  element: string
  /** Who holds each branch of the trio, in trio order. */
  at: K[][]
  /** The branches of the trio that are there, in trio order. */
  present: Branch[]
}

/**
 * Three-harmony and directional frames, three-harmony first. `at` says who holds a branch.
 * A half three-harmony frame is two of the three with the cardinal branch (子午卯酉, the middle one) among them.
 * With `focus` (an outside branch, such as a day's), only frames holding it count, and it counts as there,
 * while `at` is not asked about it.
 */
export function findFrames<K>(at: (b: Branch) => K[], focus?: Branch): FrameHit<K>[] {
  const out: FrameHit<K>[] = []
  for (const [groups, kind] of [[THREE_HARMONY, 'three-harmony'], [DIRECTIONAL, 'directional']] as const) {
    for (const [trio, element] of groups) {
      if (focus && !trio.includes(focus)) continue
      const who = trio.map((b) => (b === focus ? [] : at(b)))
      const here = trio.map((b, i) => b === focus || who[i].length > 0)
      const present = trio.filter((_, i) => here[i])
      if (present.length === 3) out.push({ kind, trio, element, at: who, present })
      else if (kind === 'three-harmony' && present.length === 2 && here[1]) out.push({ kind: 'half-three-harmony', trio, element, at: who, present })
    }
  }
  return out
}

/** Full three-way punishments (寅巳申, 丑戌未) where every branch is held. */
export function fullPunishments<K>(at: (b: Branch) => K[]): { trio: Branch[]; at: K[][] }[] {
  const out: { trio: Branch[]; at: K[][] }[] = []
  for (const trio of FULL_PUNISHMENT) {
    const who = trio.map(at)
    if (who.every((x) => x.length)) out.push({ trio, at: who })
  }
  return out
}
