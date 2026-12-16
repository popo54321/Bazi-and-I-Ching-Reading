// Korean Saju (사주팔자 四柱八字): the Korean school's reading of the shared Bazi chart.
// The four pillars come from the shared engine (ChartResult); nothing here recomputes them.
// This file builds the chart: 십성, 지장간 with 월률분야 days and the ruling stem at birth (사령),
// 12운성 (봉법 and 거법), 득령·득지·득세 and 용신 by 억부 and 조후. The relations (합충형파해 and
// 원진) are in relations.ts, the 12신살, special 신살 and 삼재 in sinsal.ts, and 대운 and 세운 in
// daeun.ts.
import * as A from 'astronomy-engine'
import type { ChartResult } from '../../chart/engine/chart'
import { lifeStage } from '../../chart/engine/chart'
import { chartForArt } from '../../chart/engine/artTime'
import { STRUCTURE_OF, type Structure } from '../bazi/strength'
import { kongWang } from '../bazi/stars'
import type { PillarKey, SimplePillar } from '../bazi/pillars'
import { CONTROLS, ELEMENTS, GENERATES, STEM_INFO, tenGod, type Branch, type Element, type Stem, type TenGod } from '../../core/ganzhi'
import { daeunOf, type Daeun } from './daeun'
import { JIJANGGAN, mainQi, type HiddenKo } from './korean'
import { relationsOf, type SajuRelation } from './relations'
import { samjaeBranches, shinsal12, specialShinsal, type ShinsalHit, type Shinsal12 } from './sinsal'

export const PILLAR_KO: Record<PillarKey, { ko: string; hanja: string; en: string; palace: string }> = {
  hour: { ko: '시주', hanja: '時柱', en: 'Hour', palace: 'children, ideas and later life' },
  day: { ko: '일주', hanja: '日柱', en: 'Day', palace: 'yourself and your spouse (배우자궁)' },
  month: { ko: '월주', hanja: '月柱', en: 'Month', palace: 'parents, siblings, work setting and your prime' },
  year: { ko: '년주', hanja: '年柱', en: 'Year', palace: 'ancestors, childhood and the wider world' },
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
  daeun: Daeun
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
  const daeun = daeunOf(base, simple, yong)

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

const GROUP_PLAIN: Record<Structure, string> = { Companion: '비겁 (peer)', Output: '식상 (output)', Wealth: '재성 (wealth)', Influence: '관성 (authority)', Resource: '인성 (resource)' }
function tenGodKoPlain(dm: Stem, s: Stem): string {
  return GROUP_PLAIN[STRUCTURE_OF[tenGod(dm, s)]]
}
