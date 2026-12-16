// Korean Saju's 신살 (神殺): the 12신살 counted from the year or day branch, the special 신살 read
// off the pillars, and the 삼재 years, which are the 역마, 육해 and 화개 branches of the birth year's
// group. chart.ts puts them on the chart, daeun.ts on each 대운 and 세운.
import { STEM_INFO, chartPairs, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import type { PillarKey, SimplePillar } from '../bazi/pillars.ts'
import { branchAt, branchIndex } from './korean.ts'

// ---------- 12신살 ----------

export const SHINSAL12 = ['겁살', '재살', '천살', '지살', '연살', '월살', '망신살', '장성살', '반안살', '역마살', '육해살', '화개살'] as const
export type Shinsal12 = (typeof SHINSAL12)[number]
export const SHINSAL12_HANJA: Record<Shinsal12, string> = {
  겁살: '劫殺', 재살: '災殺', 천살: '天殺', 지살: '地殺', 연살: '年殺', 월살: '月殺',
  망신살: '亡身殺', 장성살: '將星殺', 반안살: '攀鞍殺', 역마살: '驛馬殺', 육해살: '六害殺', 화개살: '華蓋殺',
}

/** 지살 is the first branch (生地) of the base branch's 삼합 group; 겁살 is three branches before it. */
const TRINE_START: Record<Branch, Branch> = {
  申: '申', 子: '申', 辰: '申',
  寅: '寅', 午: '寅', 戌: '寅',
  巳: '巳', 酉: '巳', 丑: '巳',
  亥: '亥', 卯: '亥', 未: '亥',
}
export function shinsal12(base: Branch, target: Branch): Shinsal12 {
  const geop = branchIndex(TRINE_START[base]) - 3
  return SHINSAL12[(branchIndex(target) - geop + 24) % 12]
}
/** The branch that carries a given 신살 for a base branch. */
export function shinsal12Branch(base: Branch, s: Shinsal12): Branch {
  return branchAt(branchIndex(TRINE_START[base]) - 3 + SHINSAL12.indexOf(s))
}

// ---------- Special 신살 ----------

/** What a special 신살 is counted from, as facts for the word sets. */
export type ShinsalBasis = 'day-stem' | 'year-stem' | 'pillar' | 'day-pillar' | 'pair' | 'needles'
/** Which side note a special 신살 carries. */
export type ShinsalNote = 'year-stem' | 'yin-yangin' | 'mujin' | 'near-day' | 'adjacent' | 'far' | 'needle'

export interface ShinsalHit {
  ko: string
  hanja: string
  pillars: PillarKey[]
  base: string
  note?: string
  /** The same base and note as facts: what it is counted from and the characters involved. */
  basis: { by: ShinsalBasis; chars: string }
  noteId?: ShinsalNote
}

const NOBLE: Record<Stem, string> = { 甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申', 丙: '亥酉', 丁: '亥酉', 辛: '寅午', 壬: '卯巳', 癸: '卯巳' }
const MUNCHANG: Record<Stem, Branch> = { 甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申', 己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯' }
const YANGIN: Record<Stem, Branch> = { 甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子', 乙: '辰', 丁: '未', 己: '未', 辛: '戌', 癸: '丑' }
const HONGYEOM: Record<Stem, Branch> = { 甲: '午', 乙: '申', 丙: '寅', 丁: '未', 戊: '辰', 己: '辰', 庚: '戌', 辛: '酉', 壬: '子', 癸: '申' }
const BAEKHO = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑']
const GOEGANG = ['庚辰', '庚戌', '壬辰', '壬戌', '戊戌']
const HYEONCHIM = ['甲', '辛', '卯', '午', '申']

/** The special 신살 in one chart. */
export function specialShinsal(pillars: SimplePillar[]): ShinsalHit[] {
  const out: ShinsalHit[] = []
  const day = pillars.find((p) => p.key === 'day')!
  const year = pillars.find((p) => p.key === 'year')!
  const dm = day.stem
  const where = (test: (p: SimplePillar) => boolean) => pillars.filter(test).map((p) => p.key)
  const add = (ko: string, hanja: string, ps: PillarKey[], base: string, basis: ShinsalHit['basis'], note?: string, noteId?: ShinsalNote) => {
    if (ps.length) out.push({ ko, hanja, pillars: ps, base, note, basis, noteId })
  }
  add('천을귀인', '天乙貴人', where((p) => NOBLE[dm].includes(p.branch)), `day stem ${dm} → ${[...NOBLE[dm]].join(' ')}`, { by: 'day-stem', chars: `${dm} → ${[...NOBLE[dm]].join(' ')}` })
  if (year.stem !== dm) add('천을귀인', '天乙貴人', where((p) => p.key !== 'year' && NOBLE[year.stem].includes(p.branch)), `year stem ${year.stem} → ${[...NOBLE[year.stem]].join(' ')}`, { by: 'year-stem', chars: `${year.stem} → ${[...NOBLE[year.stem]].join(' ')}` }, 'Counted from the year stem, a secondary base.', 'year-stem')
  add('문창귀인', '文昌貴人', where((p) => p.branch === MUNCHANG[dm]), `day stem ${dm} → ${MUNCHANG[dm]}`, { by: 'day-stem', chars: `${dm} → ${MUNCHANG[dm]}` })
  const yin = STEM_INFO[dm].polarity === 'Yin'
  add('양인살', '羊刃殺', where((p) => p.branch === YANGIN[dm]), `day stem ${dm} → ${YANGIN[dm]}`, { by: 'day-stem', chars: `${dm} → ${YANGIN[dm]}` }, yin ? 'This is the yin-stem form; many Korean teachers count 양인 for yang stems only, so read it lightly.' : undefined, yin ? 'yin-yangin' : undefined)
  add('백호살', '白虎殺', where((p) => BAEKHO.includes(p.stem + p.branch)), 'the pillar itself: 갑진 을미 병술 정축 무진 임술 계축', { by: 'pillar', chars: '갑진 을미 병술 정축 무진 임술 계축' })
  add('괴강살', '魁罡殺', GOEGANG.includes(dm + day.branch) ? ['day'] : [], 'the day pillar: 경진 경술 임진 임술 무술', { by: 'day-pillar', chars: '경진 경술 임진 임술 무술' }, 'Some schools also add 무진.', 'mujin')
  for (const [kind, ko, hanja] of [['gwimun', '귀문관살', '鬼門關殺'], ['wonjin', '원진살', '怨嗔殺']] as const) {
    for (const { a, b, i, j } of chartPairs(pillars, [kind])) {
      const adjacent = Math.abs(i - j) === 1
      const touchesDay = a.key === 'day' || b.key === 'day'
      add(ko, hanja, [a.key, b.key], `branch pair ${a.branch}${b.branch}`, { by: 'pair', chars: a.branch + b.branch }, adjacent && touchesDay ? 'Next to the day branch, so it is felt most.' : adjacent ? 'Adjacent pillars, so it is clearly felt.' : 'Pillars far apart, so it is mild.', adjacent && touchesDay ? 'near-day' : adjacent ? 'adjacent' : 'far')
    }
  }
  add('홍염살', '紅艶殺', where((p) => p.branch === HONGYEOM[dm]), `day stem ${dm} → ${HONGYEOM[dm]}`, { by: 'day-stem', chars: `${dm} → ${HONGYEOM[dm]}` })
  const needles = pillars.flatMap((p) => [p.stem, p.branch].filter((c) => HYEONCHIM.includes(c)).map((c) => ({ c, key: p.key })))
  if (needles.length >= 2 || needles.some((n) => n.key === 'day'))
    add('현침살', '懸針殺', [...new Set(needles.map((n) => n.key))], `needle-shaped characters 甲 辛 卯 午 申: ${needles.map((n) => n.c).join(' ')}`, { by: 'needles', chars: needles.map((n) => n.c).join(' ') }, 'Counted when it sits in the day pillar or appears twice or more. Some teachers also count 未.', 'needle')
  return out
}

// ---------- 삼재 ----------

/** The three 삼재 years: coming in, staying and going out. */
export type Samjae = '들삼재' | '눌삼재' | '날삼재'

/** 들삼재, 눌삼재, 날삼재 branches for a birth-year branch: the 역마, 육해 and 화개 branches of its group. */
export function samjaeBranches(yearBranch: Branch): [Branch, Branch, Branch] {
  return [shinsal12Branch(yearBranch, '역마살'), shinsal12Branch(yearBranch, '육해살'), shinsal12Branch(yearBranch, '화개살')]
}
export function samjaeOf(yearBranch: Branch, branch: Branch): Samjae | null {
  const i = samjaeBranches(yearBranch).indexOf(branch)
  return i < 0 ? null : (['들삼재', '눌삼재', '날삼재'] as const)[i]
}
