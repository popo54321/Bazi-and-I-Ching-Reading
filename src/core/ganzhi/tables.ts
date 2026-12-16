// Stem, branch and element tables, the Ten Gods and pillar helpers (docs/architecture.md, PR 3).
// Canonical form everywhere in the app: Chinese characters (甲..癸, 子..亥).
// No imports, so the plain-Node calendar script (scripts/calendar.ts) can load it.

export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const

export type Stem = (typeof STEMS)[number]
export type Branch = (typeof BRANCHES)[number]
export type Element = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water'
export type Polarity = 'Yang' | 'Yin'

export const ELEMENTS: Element[] = ['Wood', 'Fire', 'Earth', 'Metal', 'Water']

export const ELEMENT_CN: Record<Element, string> = {
  Wood: '木',
  Fire: '火',
  Earth: '土',
  Metal: '金',
  Water: '水',
}

interface StemInfo {
  pinyin: string
  element: Element
  polarity: Polarity
}

export const STEM_INFO: Record<Stem, StemInfo> = {
  甲: { pinyin: 'Jia', element: 'Wood', polarity: 'Yang' },
  乙: { pinyin: 'Yi', element: 'Wood', polarity: 'Yin' },
  丙: { pinyin: 'Bing', element: 'Fire', polarity: 'Yang' },
  丁: { pinyin: 'Ding', element: 'Fire', polarity: 'Yin' },
  戊: { pinyin: 'Wu', element: 'Earth', polarity: 'Yang' },
  己: { pinyin: 'Ji', element: 'Earth', polarity: 'Yin' },
  庚: { pinyin: 'Geng', element: 'Metal', polarity: 'Yang' },
  辛: { pinyin: 'Xin', element: 'Metal', polarity: 'Yin' },
  壬: { pinyin: 'Ren', element: 'Water', polarity: 'Yang' },
  癸: { pinyin: 'Gui', element: 'Water', polarity: 'Yin' },
}

interface BranchInfo {
  pinyin: string
  animal: string
  element: Element
  polarity: Polarity
  /** Hidden stems in order: main qi, middle qi, residual qi. */
  hidden: Stem[]
}

export const BRANCH_INFO: Record<Branch, BranchInfo> = {
  子: { pinyin: 'Zi', animal: 'Rat', element: 'Water', polarity: 'Yang', hidden: ['癸'] },
  丑: { pinyin: 'Chou', animal: 'Ox', element: 'Earth', polarity: 'Yin', hidden: ['己', '癸', '辛'] },
  寅: { pinyin: 'Yin', animal: 'Tiger', element: 'Wood', polarity: 'Yang', hidden: ['甲', '丙', '戊'] },
  卯: { pinyin: 'Mao', animal: 'Rabbit', element: 'Wood', polarity: 'Yin', hidden: ['乙'] },
  辰: { pinyin: 'Chen', animal: 'Dragon', element: 'Earth', polarity: 'Yang', hidden: ['戊', '乙', '癸'] },
  巳: { pinyin: 'Si', animal: 'Snake', element: 'Fire', polarity: 'Yin', hidden: ['丙', '庚', '戊'] },
  午: { pinyin: 'Wu', animal: 'Horse', element: 'Fire', polarity: 'Yang', hidden: ['丁', '己'] },
  未: { pinyin: 'Wei', animal: 'Goat', element: 'Earth', polarity: 'Yin', hidden: ['己', '丁', '乙'] },
  申: { pinyin: 'Shen', animal: 'Monkey', element: 'Metal', polarity: 'Yang', hidden: ['庚', '壬', '戊'] },
  酉: { pinyin: 'You', animal: 'Rooster', element: 'Metal', polarity: 'Yin', hidden: ['辛'] },
  戌: { pinyin: 'Xu', animal: 'Dog', element: 'Earth', polarity: 'Yang', hidden: ['戊', '辛', '丁'] },
  亥: { pinyin: 'Hai', animal: 'Pig', element: 'Water', polarity: 'Yin', hidden: ['壬', '甲'] },
}

export type TenGod =
  | '比肩'
  | '劫财'
  | '食神'
  | '伤官'
  | '偏财'
  | '正财'
  | '七杀'
  | '正官'
  | '偏印'
  | '正印'

export const TEN_GOD_EN: Record<TenGod, string> = {
  比肩: 'Friend',
  劫财: 'Rob Wealth',
  食神: 'Eating God',
  伤官: 'Hurting Officer',
  偏财: 'Indirect Wealth',
  正财: 'Direct Wealth',
  七杀: 'Seven Killings',
  正官: 'Direct Officer',
  偏印: 'Indirect Resource',
  正印: 'Direct Resource',
}

// Element cycles
export const GENERATES: Record<Element, Element> = {
  Wood: 'Fire',
  Fire: 'Earth',
  Earth: 'Metal',
  Metal: 'Water',
  Water: 'Wood',
}
export const CONTROLS: Record<Element, Element> = {
  Wood: 'Earth',
  Earth: 'Water',
  Water: 'Fire',
  Fire: 'Metal',
  Metal: 'Wood',
}

/** Ten god of `other` stem relative to the day master stem. */
export function tenGod(dayMaster: Stem, other: Stem): TenGod {
  const dm = STEM_INFO[dayMaster]
  const o = STEM_INFO[other]
  const same = dm.polarity === o.polarity
  if (dm.element === o.element) return same ? '比肩' : '劫财'
  if (GENERATES[dm.element] === o.element) return same ? '食神' : '伤官'
  if (CONTROLS[dm.element] === o.element) return same ? '偏财' : '正财'
  if (CONTROLS[o.element] === dm.element) return same ? '七杀' : '正官'
  // o generates day master
  return same ? '偏印' : '正印'
}

export function isStem(s: string): s is Stem {
  return (STEMS as readonly string[]).includes(s)
}
export function isBranch(s: string): s is Branch {
  return (BRANCHES as readonly string[]).includes(s)
}

export function splitGanZhi(gz: string): { stem: Stem; branch: Branch } {
  const [s, b] = [...gz]
  if (!isStem(s) || !isBranch(b)) throw new Error(`Not a stem-branch pair: ${gz}`)
  return { stem: s, branch: b }
}

/** One pillar: a heavenly stem over an earthly branch. */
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
