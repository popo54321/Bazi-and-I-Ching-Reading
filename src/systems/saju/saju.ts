// Korean Saju (사주팔자 四柱八字): the Korean school's reading of the shared Bazi chart.
// The four pillars come from the shared engine (ChartResult); nothing here recomputes them.
// This module adds what Korean practice looks at: 십성, 지장간 with 월률분야 days and the
// ruling stem at birth (사령), 12운성 (봉법 and 거법), 득령·득지·득세, 용신 by 억부 and 조후,
// 합충형파해 and 원진, the 12신살 and the special 신살, 공망, 대운, 세운 and 삼재.
import * as A from 'astronomy-engine'
import type { ChartResult } from '../../chart/engine/chart'
import { lifeStage } from '../../chart/engine/chart'
import { chartForArt } from '../../chart/engine/artTime'
import { STRUCTURE_OF, kongWang, type PillarKey, type SimplePillar, type Structure } from '../../shared/analysis'
import { assessPillar, yearGanZhi, type Verdict } from '../../shared/flow'
import { CONTROLS, ELEMENTS, GENERATES, STEM_INFO, tenGod, type Branch, type Element, type Stem, type TenGod } from '../../shared/ganzhi'
import {
  DESTRUCTION,
  DIRECTIONAL,
  PUNISHMENT,
  SELF_PUNISH,
  SIX_CLASH,
  SIX_COMBINE,
  SIX_HARM,
  STEM_CLASH,
  STEM_COMBINE,
  THREE_HARMONY,
  pairKey,
} from '../../calendar/interactions'
import { JIJANGGAN, branchAt, branchIndex, type HiddenKo } from './korean'

export const PILLAR_KO: Record<PillarKey, { ko: string; hanja: string; en: string; palace: string }> = {
  hour: { ko: '시주', hanja: '時柱', en: 'Hour', palace: 'children, ideas and later life' },
  day: { ko: '일주', hanja: '日柱', en: 'Day', palace: 'yourself and your spouse (배우자궁)' },
  month: { ko: '월주', hanja: '月柱', en: 'Month', palace: 'parents, siblings, work setting and your prime' },
  year: { ko: '년주', hanja: '年柱', en: 'Year', palace: 'ancestors, childhood and the wider world' },
}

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

// ---------- 조후용신 (調候用神), from 窮通寶鑑 ----------
// Rows: day stem; columns: month branch from 寅. Each cell lists the stems in order of use.
const MONTHS: Branch[] = ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑']
const JOHU_ROWS: Record<Stem, string[]> = {
  甲: ['丙癸', '庚丙丁戊己', '庚丁壬', '癸庚丁', '癸庚丁', '癸庚丁', '庚丁壬', '庚丁丙', '庚甲丁壬癸', '庚丁丙戊', '丁庚丙', '丁庚丙'],
  乙: ['丙癸', '丙癸', '癸丙戊', '癸', '癸丙', '癸丙', '丙癸己', '癸丙丁', '癸辛', '丙戊', '丙', '丙'],
  丙: ['壬庚', '壬己', '壬甲', '壬癸庚', '壬庚', '壬庚', '壬戊', '壬癸', '甲壬', '甲戊庚壬', '壬戊己', '壬甲'],
  丁: ['甲庚', '庚甲', '甲庚', '甲庚', '壬庚癸', '甲壬庚', '甲庚丙戊', '甲庚丙戊', '甲庚戊', '甲庚', '甲庚', '甲庚'],
  戊: ['丙甲癸', '丙甲癸', '甲丙癸', '甲丙癸', '壬甲丙', '癸丙甲', '丙癸甲', '丙癸', '甲丙癸', '甲丙', '丙甲', '丙甲'],
  己: ['丙庚甲', '甲癸丙', '丙癸甲', '癸丙', '癸丙', '癸丙', '丙癸', '丙癸', '甲丙癸', '丙甲戊', '丙甲戊', '丙甲戊'],
  庚: ['戊甲壬丙丁', '丁甲庚丙', '甲丁壬癸', '壬戊丙丁', '壬癸', '丁甲', '丁甲', '丁甲丙', '甲壬', '丁丙', '丁甲丙', '丙丁甲'],
  辛: ['己壬庚', '壬甲', '壬甲', '壬甲癸', '壬己癸', '壬庚甲', '壬甲戊', '壬甲', '壬甲', '壬丙', '丙戊壬甲', '丙壬戊己'],
  壬: ['庚丙戊', '戊辛庚', '甲庚', '壬辛庚癸', '癸庚辛', '辛甲', '戊丁', '甲庚', '甲丙', '戊丙庚', '戊丙', '丙丁甲'],
  癸: ['辛丙', '庚辛', '丙辛甲', '辛', '庚辛壬癸', '庚辛壬癸', '丁', '辛丙', '辛甲壬癸', '庚辛戊丁', '丙辛', '丙丁'],
}
export function johuStems(dm: Stem, month: Branch): Stem[] {
  return [...JOHU_ROWS[dm][MONTHS.indexOf(month)]] as Stem[]
}

// ---------- Types ----------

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

export interface SajuRelation {
  ko: string
  hanja: string
  pillars: PillarKey[]
  detail: string
  tone: 'harmony' | 'tension' | 'mixed'
  /** The characters involved, e.g. "甲己", and for a combination the element it leans to. */
  chars: string
  toward?: string
  punish?: 'ungrateful' | 'bullying' | 'rude'
}

/** How an outside pillar meets one or more natal pillars, as facts (the English is in `relations`). */
export interface FlowLink {
  /** The shared engine's Chinese name for the relation, or 怨嗔 for 원진. */
  zh: string
  with: PillarKey[]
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

export interface SeunYear {
  year: number
  stem: Stem
  branch: Branch
  stemGod: TenGod
  branchGod: TenGod
  stage: string
  byYear: Shinsal12
  byDay: Shinsal12
  samjae: '들삼재' | '눌삼재' | '날삼재' | null
  verdict: Verdict
  relations: string[]
  links: FlowLink[]
  ageKorean: number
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
  daeun: { forward: boolean; daeunsu: number; startDate: { year: number; month: number; day: number }; pillars: DaeunPillar[] }
  samjaeBranches: [Branch, Branch, Branch]
}

// ---------- Building blocks ----------

const STRENGTH_KO: Record<string, { ko: StrengthKo; hanja: string }> = {
  'Very strong': { ko: '극신강', hanja: '極身強' },
  Strong: { ko: '신강', hanja: '身強' },
  Balanced: { ko: '중화', hanja: '中和' },
  Weak: { ko: '신약', hanja: '身弱' },
  'Very weak': { ko: '극신약', hanja: '極身弱' },
}

const supports = (dm: Stem, s: Stem) => {
  const g = STRUCTURE_OF[tenGod(dm, s)]
  return g === 'Companion' || g === 'Resource'
}
const mainQi = (b: Branch): Stem => JIJANGGAN[b][JIJANGGAN[b].length - 1].stem
export const generatorOf = (e: Element): Element => ELEMENTS.find((x) => GENERATES[x] === e)!
export const controllerOf = (e: Element): Element => ELEMENTS.find((x) => CONTROLS[x] === e)!

/** 월령 사령: which hidden stem of the month branch rules on the day of birth, counted from the month's 절. */
function saryeongAt(utcMs: number, monthBranch: Branch): Saryeong | null {
  const t = A.MakeTime(new Date(utcMs))
  const lon = A.SunPosition(t).elon
  // The 절 terms sit at 315° + 30°k.
  const jieLon = (Math.floor((((lon - 315) % 360) + 360) % 360 / 30) * 30 + 315) % 360
  const found = A.SearchSunLongitude(jieLon, t.AddDays(-35), 40)
  if (!found) return null
  const days = (utcMs - found.date.getTime()) / 86_400_000
  const day = Math.floor(days) + 1
  let acc = 0
  for (const h of JIJANGGAN[monthBranch]) {
    acc += h.days
    if (days < acc) return { stem: h.stem, role: h.role, day, term: JIE_NAME[jieLon] }
  }
  const last = JIJANGGAN[monthBranch][JIJANGGAN[monthBranch].length - 1]
  return { stem: last.stem, role: last.role, day, term: JIE_NAME[jieLon] }
}
const JIE_NAME: Record<number, string> = {
  315: '입춘', 345: '경칩', 15: '청명', 45: '입하', 75: '망종', 105: '소서', 135: '입추', 165: '백로', 195: '한로', 225: '입동', 255: '대설', 285: '소한',
}

function relationsOf(pillars: SimplePillar[]): SajuRelation[] {
  const out: SajuRelation[] = []
  for (let i = 0; i < pillars.length; i++)
    for (let j = i + 1; j < pillars.length; j++) {
      const a = pillars[i]
      const b = pillars[j]
      const both: PillarKey[] = [a.key, b.key]
      const sk = pairKey(a.stem, b.stem)
      if (STEM_COMBINE.has(sk)) out.push({ ko: '천간합', hanja: '天干合', pillars: both, detail: `${a.stem}${b.stem} combine towards ${STEM_COMBINE.get(sk)}`, tone: 'harmony', chars: a.stem + b.stem, toward: STEM_COMBINE.get(sk) })
      if (STEM_CLASH.has(sk)) out.push({ ko: '천간충', hanja: '天干沖', pillars: both, detail: `${a.stem}${b.stem} clash`, tone: 'tension', chars: a.stem + b.stem })
      const bk = pairKey(a.branch, b.branch)
      if (SIX_COMBINE.has(bk)) out.push({ ko: '육합', hanja: '六合', pillars: both, detail: `${a.branch}${b.branch} combine towards ${SIX_COMBINE.get(bk)}`, tone: 'harmony', chars: a.branch + b.branch, toward: SIX_COMBINE.get(bk) })
      if (SIX_CLASH.has(bk)) out.push({ ko: '충', hanja: '沖', pillars: both, detail: `${a.branch}${b.branch} clash`, tone: 'tension', chars: a.branch + b.branch })
      if (PUNISHMENT.has(bk)) {
        const kind = PUNISHMENT.get(bk)
        const name = kind === 'ungrateful' ? '무은지형 (無恩之刑, ungrateful)' : kind === 'bullying' ? '지세지형 (持勢之刑, power)' : '무례지형 (無禮之刑, rude)'
        out.push({ ko: '형', hanja: '刑', pillars: both, detail: `${a.branch}${b.branch} punishment: ${name}`, tone: 'tension', chars: a.branch + b.branch, punish: kind === 'ungrateful' ? 'ungrateful' : kind === 'bullying' ? 'bullying' : 'rude' })
      }
      if (a.branch === b.branch && SELF_PUNISH.has(a.branch)) out.push({ ko: '자형', hanja: '自刑', pillars: both, detail: `${a.branch}${b.branch} self-punishment`, tone: 'tension', chars: a.branch + b.branch })
      if (DESTRUCTION.has(bk)) out.push({ ko: '파', hanja: '破', pillars: both, detail: `${a.branch}${b.branch} break`, tone: 'tension', chars: a.branch + b.branch })
      if (SIX_HARM.has(bk)) out.push({ ko: '해', hanja: '害', pillars: both, detail: `${a.branch}${b.branch} harm`, tone: 'tension', chars: a.branch + b.branch })
      if (WONJIN.has(bk)) out.push({ ko: '원진', hanja: '怨嗔', pillars: both, detail: `${a.branch}${b.branch} resentment`, tone: 'tension', chars: a.branch + b.branch })
    }
  for (const [groups, ko, hanja] of [
    [THREE_HARMONY, '삼합', '三合'],
    [DIRECTIONAL, '방합', '方合'],
  ] as const) {
    for (const [trio, element] of groups) {
      const at = trio.map((t) => pillars.filter((p) => p.branch === t).map((p) => p.key))
      const present = at.filter((x) => x.length).length
      if (present === 3) out.push({ ko, hanja, pillars: [...new Set(at.flat())], detail: `${trio.join('')} complete ${element} frame`, tone: 'harmony', chars: trio.join(''), toward: element })
      else if (ko === '삼합' && present === 2 && at[1].length)
        out.push({ ko: '반합', hanja: '半合', pillars: at.flat(), detail: `${trio.filter((_, i) => at[i].length).join('')} half ${element} frame`, tone: 'harmony', chars: trio.filter((_, i) => at[i].length).join(''), toward: element })
    }
  }
  for (const trio of [['寅', '巳', '申'], ['丑', '戌', '未']] as Branch[][]) {
    const at = trio.map((t) => pillars.filter((p) => p.branch === t).map((p) => p.key))
    if (at.every((x) => x.length)) out.push({ ko: '삼형', hanja: '三刑', pillars: at.flat(), detail: `${trio.join('')} full punishment`, tone: 'tension', chars: trio.join('') })
  }
  return out
}

const pairs = (xs: string[]) => new Set(xs.map((x) => pairKey(x[0], x[1])))
export const WONJIN = pairs(['子未', '丑午', '寅酉', '卯申', '辰亥', '巳戌'])
export const GWIMUN = pairs(['子酉', '丑午', '寅未', '卯申', '辰亥', '巳戌'])

const NOBLE: Record<Stem, string> = { 甲: '丑未', 戊: '丑未', 庚: '丑未', 乙: '子申', 己: '子申', 丙: '亥酉', 丁: '亥酉', 辛: '寅午', 壬: '卯巳', 癸: '卯巳' }
const MUNCHANG: Record<Stem, Branch> = { 甲: '巳', 乙: '午', 丙: '申', 丁: '酉', 戊: '申', 己: '酉', 庚: '亥', 辛: '子', 壬: '寅', 癸: '卯' }
const YANGIN: Record<Stem, Branch> = { 甲: '卯', 丙: '午', 戊: '午', 庚: '酉', 壬: '子', 乙: '辰', 丁: '未', 己: '未', 辛: '戌', 癸: '丑' }
const HONGYEOM: Record<Stem, Branch> = { 甲: '午', 乙: '申', 丙: '寅', 丁: '未', 戊: '辰', 己: '辰', 庚: '戌', 辛: '酉', 壬: '子', 癸: '申' }
const BAEKHO = ['甲辰', '乙未', '丙戌', '丁丑', '戊辰', '壬戌', '癸丑']
const GOEGANG = ['庚辰', '庚戌', '壬辰', '壬戌', '戊戌']
const HYEONCHIM = ['甲', '辛', '卯', '午', '申']

function specialShinsal(pillars: SimplePillar[]): ShinsalHit[] {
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
  for (const [set, ko, hanja] of [[GWIMUN, '귀문관살', '鬼門關殺'], [WONJIN, '원진살', '怨嗔殺']] as const) {
    for (let i = 0; i < pillars.length; i++)
      for (let j = i + 1; j < pillars.length; j++) {
        const a = pillars[i]
        const b = pillars[j]
        if (set.has(pairKey(a.branch, b.branch))) {
          const adjacent = Math.abs(i - j) === 1
          const touchesDay = a.key === 'day' || b.key === 'day'
          add(ko, hanja, [a.key, b.key], `branch pair ${a.branch}${b.branch}`, { by: 'pair', chars: a.branch + b.branch }, adjacent && touchesDay ? 'Next to the day branch, so it is felt most.' : adjacent ? 'Adjacent pillars, so it is clearly felt.' : 'Pillars far apart, so it is mild.', adjacent && touchesDay ? 'near-day' : adjacent ? 'adjacent' : 'far')
        }
      }
  }
  add('홍염살', '紅艶殺', where((p) => p.branch === HONGYEOM[dm]), `day stem ${dm} → ${HONGYEOM[dm]}`, { by: 'day-stem', chars: `${dm} → ${HONGYEOM[dm]}` })
  const needles = pillars.flatMap((p) => [p.stem, p.branch].filter((c) => HYEONCHIM.includes(c)).map((c) => ({ c, key: p.key })))
  if (needles.length >= 2 || needles.some((n) => n.key === 'day'))
    add('현침살', '懸針殺', [...new Set(needles.map((n) => n.key))], `needle-shaped characters 甲 辛 卯 午 申: ${needles.map((n) => n.c).join(' ')}`, { by: 'needles', chars: needles.map((n) => n.c).join(' ') }, 'Counted when it sits in the day pillar or appears twice or more. Some teachers also count 未.', 'needle')
  return out
}

// ---------- 용신 ----------

function yongsinOf(pillars: SimplePillar[], base: ChartResult): Yongsin {
  const s = base.analysis.strength
  const dm = pillars.find((p) => p.key === 'day')!.stem
  const month = pillars.find((p) => p.key === 'month')!.branch
  const dmEl = STEM_INFO[dm].element
  const eokbu = s.favourable[0]
  const strong = s.label === 'Strong' || s.label === 'Very strong'
  const eokbuWhy = strong
    ? `The day master is strong, so 억부 (抑扶, "hold down the strong, lift the weak") looks for an element that drains or controls it. ${s.reasoning[s.reasoning.length - 1]}`
    : `The day master is weak, so 억부 looks for an element that feeds or backs it up. ${s.reasoning[s.reasoning.length - 1]}`
  const johu = johuStems(dm, month)
  const hot = ['巳', '午', '未'].includes(month)
  const cold = ['亥', '子', '丑'].includes(month)
  const season = hot ? 'summer, when the chart runs hot and dry' : cold ? 'winter, when the chart runs cold and wet' : ['寅', '卯', '辰'].includes(month) ? 'spring' : 'autumn'
  const johuWhy = `궁통보감 (窮通寶鑑) gives ${johu.join(', ')} for a ${dm} day master born in a ${month} month (${season}). ${johu[0]} (${STEM_INFO[johu[0]].element}) is the first choice${johu[1] ? ` and ${johu[1]} (${STEM_INFO[johu[1]].element}) the helper` : ''}.`
  const johuEl = STEM_INFO[johu[0]].element
  const method: Yongsin['method'] = (hot || cold) && johuEl !== dmEl ? '조후' : '억부'
  const yongsin = method === '조후' ? johuEl : eokbu
  const huisin = generatorOf(yongsin)
  const gisin = controllerOf(yongsin)
  const gusin = generatorOf(gisin)
  const hansin = ELEMENTS.find((e) => ![yongsin, huisin, gisin, gusin].includes(e))!
  const reasoning: string[] = []
  if (method === '조후') reasoning.push(`Born in ${season}, climate comes first: Korean practice puts 조후 (調候, balancing heat and cold) ahead of 억부 when the season is extreme. So the 용신 is ${johuEl}.`)
  else reasoning.push(`Born in ${season}, the climate is mild, so 억부 decides the 용신 (${eokbu}); 조후 is kept as a check.`)
  if (eokbu === johuEl) reasoning.push(`Both methods point to ${eokbu}, so it is a safe choice of 용신.`)
  else if (johu.some((x) => STEM_INFO[x].element === eokbu)) reasoning.push(`The 조후 list also contains ${eokbu}, so the two methods agree in substance.`)
  else reasoning.push(`The two methods differ (억부 ${eokbu}, 조후 ${johuEl}); a reader weighs which need is more urgent. This app follows the rule above.`)
  reasoning.push(`From the 용신 follow the other four: 희신 (喜神, helper) is the element that feeds it, 기신 (忌神, the harmful one) is the element that attacks it, 구신 (仇神, enemy) feeds the 기신, and 한신 (閑神, idle) is what is left.`)
  return { eokbu, eokbuWhy, johu, johuWhy, method, yongsin, huisin, gisin, gusin, hansin, reasoning }
}

// ---------- 삼재 ----------

/** 들삼재, 눌삼재, 날삼재 branches for a birth-year branch: the 역마, 육해 and 화개 branches of its group. */
export function samjaeBranches(yearBranch: Branch): [Branch, Branch, Branch] {
  return [shinsal12Branch(yearBranch, '역마살'), shinsal12Branch(yearBranch, '육해살'), shinsal12Branch(yearBranch, '화개살')]
}
export function samjaeOf(yearBranch: Branch, branch: Branch): SeunYear['samjae'] {
  const i = samjaeBranches(yearBranch).indexOf(branch)
  return i < 0 ? null : (['들삼재', '눌삼재', '날삼재'] as const)[i]
}

// ---------- Main ----------

export function sajuChart(bazi: ChartResult): SajuChart {
  // Korean practice can count sun time and the 23:00 hour differently from Bazi (Birth details).
  const base = chartForArt(bazi, 'saju')
  const simple: SimplePillar[] = base.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
  const dm = base.dayMaster.stem
  const year = simple.find((p) => p.key === 'year')!
  const dayP = simple.find((p) => p.key === 'day')!
  const month = simple.find((p) => p.key === 'month')!
  const pillars: SajuPillar[] = base.pillars.map((p) => ({
    key: p.key,
    stem: p.stem,
    branch: p.branch,
    stemGod: p.key === 'day' ? null : tenGod(dm, p.stem),
    branchGod: tenGod(dm, mainQi(p.branch)),
    hidden: JIJANGGAN[p.branch].map((h) => ({ ...h, god: tenGod(dm, h.stem) })),
    stage: lifeStage(dm, p.branch),
    selfStage: lifeStage(p.stem, p.branch),
    naYin: p.naYin,
    byYear: shinsal12(year.branch, p.branch),
    byDay: shinsal12(dayP.branch, p.branch),
  }))

  // 득령, 득지, 득시, 득세
  const deukryeong = supports(dm, mainQi(month.branch))
  const deukji = supports(dm, mainQi(dayP.branch))
  const hour = simple.find((p) => p.key === 'hour')
  const deuksi = hour ? supports(dm, mainQi(hour.branch)) : null
  const others: Stem[] = [...simple.filter((p) => p.key !== 'day').map((p) => p.stem), ...simple.filter((p) => p.key !== 'month' && p.key !== 'day').map((p) => mainQi(p.branch))]
  const sup = others.filter((s) => supports(dm, s)).length
  const deukse = { support: sup, of: others.length, yes: sup * 2 > others.length }
  const st = base.analysis.strength
  const label = STRENGTH_KO[st.label]
  const yesCount = [deukryeong, deukji, deukse.yes].filter(Boolean).length
  const reasoning = [
    `득령 (得令, the season backs you): ${deukryeong ? 'yes' : 'no'}. The month branch ${month.branch}'s main stem ${mainQi(month.branch)} is ${tenGodKoPlain(dm, mainQi(month.branch))} to you.`,
    `득지 (得地, the seat backs you): ${deukji ? 'yes' : 'no'}. The day branch ${dayP.branch}'s main stem ${mainQi(dayP.branch)} is ${tenGodKoPlain(dm, mainQi(dayP.branch))}.`,
    `득세 (得勢, numbers back you): ${deukse.yes ? 'yes' : 'no'}. ${sup} of the other ${others.length} characters (the other stems, and the year and hour branches) are 비겁 or 인성.`,
    ...(deuksi === null ? [] : [`득시 (得時, the hour backs you): ${deuksi ? 'yes' : 'no'}.`]),
    `With ${yesCount} of the three main tests passed and ${st.supportPercent}% of the weighted points on your side (month branch counted double), the day master reads as ${label.ko} (${label.hanja}).`,
  ]

  const counts = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>
  for (const p of base.pillars) {
    counts[p.stemElement] += 1
    counts[p.branchElement] += 1
  }

  const kw = base.analysis.kongWang
  const yong = yongsinOf(simple, base)
  const sa = base.luck.startAfter
  const daeunsu = Math.max(1, Math.round(sa.years + sa.months / 12 + sa.days / 365))
  const y = base.input.date.year
  const pseudo = { ...st, favourable: [yong.yongsin, yong.huisin], unfavourable: [yong.gisin, yong.gusin] }
  const daeun: SajuChart['daeun'] = {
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

  return {
    base,
    gender: base.input.gender,
    pillars,
    dm,
    saryeong: saryeongAt(base.utcMillis, month.branch),
    elements: ELEMENTS.map((e) => ({ element: e, count: counts[e], percent: base.analysis.elements.find((x) => x.key === e)!.percent })),
    groups: base.analysis.structures.map((s) => ({ key: s.key, percent: s.percent })),
    strength: { ko: label.ko, hanja: label.hanja, supportPercent: st.supportPercent, deukryeong, deukji, deuksi, deukse, reasoning },
    yongsin: yong,
    relations: relationsOf(simple),
    shinsal: specialShinsal(simple),
    gongmang: { byDay: kongWang(dayP.stem, dayP.branch), byYear: kw.byYear, hits: kw.hits },
    daeun,
    samjaeBranches: samjaeBranches(year.branch),
  }
}

/** A period is only called helpful when it brings the 용신 or 희신 itself, not just combinations. */
function capVerdict(v: Verdict, stem: Stem, branch: Branch, y: Yongsin): Verdict {
  const good = [y.yongsin, y.huisin]
  const brings = good.includes(STEM_INFO[stem].element) || good.includes(STEM_INFO[JIJANGGAN[branch][JIJANGGAN[branch].length - 1].stem].element)
  return v === 'favourable' && !brings ? 'mixed' : v
}

const REL_KO: Record<string, string> = {
  天干合: '천간합', 天干冲: '천간충', 六合: '육합', 六冲: '충', 六害: '해', 六破: '파', 刑: '형', 自刑: '자형',
  伏吟: '복음 (伏吟, same pillar)', '反吟/天克地冲': '반음 (天剋地沖, stem and branch both clash)', 三合: '삼합', 三会: '방합', 半合: '반합',
}
const PILLAR_WORD: Record<PillarKey, string> = { year: '년주', month: '월주', day: '일주', hour: '시주' }
/** Korean names for how an outside pillar meets the natal pillars, plus 원진. */
function flowRelations(branch: Branch, rel: { zh: string; detail: string; with: PillarKey[] }[], natal: SimplePillar[]): string[] {
  const out = rel.map((r) => `${REL_KO[r.zh] ?? r.zh}: ${r.detail} with your ${r.with.map((k) => PILLAR_WORD[k]).join(' and ')}`)
  for (const p of natal) if (WONJIN.has(pairKey(branch, p.branch))) out.push(`원진: ${branch}–${p.branch} resentment with your ${PILLAR_WORD[p.key]}`)
  return out
}

/** The same meetings as flowRelations, as facts. */
function flowLinks(branch: Branch, rel: { zh: string; with: PillarKey[] }[], natal: SimplePillar[]): FlowLink[] {
  const out: FlowLink[] = rel.map((r) => ({ zh: r.zh, with: r.with }))
  for (const p of natal) if (WONJIN.has(pairKey(branch, p.branch))) out.push({ zh: '怨嗔', with: [p.key] })
  return out
}

const GROUP_PLAIN: Record<Structure, string> = { Companion: '비겁 (peer)', Output: '식상 (output)', Wealth: '재성 (wealth)', Influence: '관성 (authority)', Resource: '인성 (resource)' }
function tenGodKoPlain(dm: Stem, s: Stem): string {
  return GROUP_PLAIN[STRUCTURE_OF[tenGod(dm, s)]]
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
