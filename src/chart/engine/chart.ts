import type { ArtTime } from './artTime.types.ts'
import { LunarUtil, Solar } from 'lunar-typescript'
import { analyseChart, type ChartAnalysis } from '../../arts/bazi/analysis.ts'
import { palaces as palacesOf, type Palace } from '../../arts/bazi/palaces.ts'
import {
  BRANCH_INFO,
  ELEMENTS,
  STEM_INFO,
  splitGanZhi,
  tenGod,
  type Branch,
  type Element,
  type Stem,
  type TenGod,
} from '../../core/ganzhi/index.ts'
import {
  localToUtc,
  trueSolarOffsetMinutes,
  utcToFixedOffset,
  zoneOffsetMinutes,
  type LocalDateTime,
} from './time.ts'

export type Gender = 'male' | 'female'

/** Reads a stored or imported gender. Anything other than 'female' (old 'unspecified', missing, junk) becomes 'male'. */
export const normaliseGender = (g: unknown): Gender => (g === 'female' ? 'female' : 'male')

import type { ZiHourRule } from '../../shared/settings.ts'
export type { ZiHourRule } from '../../shared/settings.ts'

export interface ChartInput {
  date: { year: number; month: number; day: number }
  /** null when the birth time is unknown */
  time: { hour: number; minute: number } | null
  timeZone: string // IANA, e.g. 'Asia/Bangkok'
  longitude?: number // degrees east, needed for true solar time
  latitude?: number // degrees north, needed for Western and Thai houses
  placeName?: string
  gender: Gender
  useTrueSolarTime: boolean
  ziHourRule: ZiHourRule
  /** Each art's own way of counting the birth time, where it has one (see artTime.ts). */
  artTime?: Partial<ArtTime>
}

export interface HiddenStem {
  stem: Stem
  element: Element
  tenGod: TenGod
  /** 'main' | 'middle' | 'residual' */
  role: 'main' | 'middle' | 'residual'
}

export interface Pillar {
  key: 'year' | 'month' | 'day' | 'hour'
  stem: Stem
  branch: Branch
  stemElement: Element
  branchElement: Element
  /** null for the day stem itself (it is the Day Master) */
  stemTenGod: TenGod | null
  hidden: HiddenStem[]
  naYin: string
  lifeStage: string
}

export interface LuckPillar {
  index: number // 1-based
  stem: Stem
  branch: Branch
  stemTenGod: TenGod
  branchTenGod: TenGod // ten god of the branch's main hidden stem
  startYear: number
  endYear: number
  /** Western (completed-years) age in the start year, approximate to within a year */
  startAge: number
}

export interface ElementScore {
  element: Element
  count: number // visible characters (stems + branches)
  weighted: number // including hidden stems
  percent: number // share of weighted total
}

export interface ChartResult {
  input: ChartInput
  /** The UTC instant of birth (null-time charts use local noon) */
  utcMillis: number
  /** Clock time actually used for the day and hour pillars */
  usedLocalTime: LocalDateTime
  /** Minutes the used time differs from the entered clock time (true solar correction) */
  solarCorrectionMinutes: number
  pillars: Pillar[] // year, month, day, (hour)
  dayMaster: { stem: Stem; element: Element; polarity: 'Yang' | 'Yin' }
  elements: ElementScore[]
  luck: {
    forward: boolean
    startDate: { year: number; month: number; day: number }
    startAfter: { years: number; months: number; days: number }
    pillars: LuckPillar[]
  }
  /** Strength, favourable elements, pattern, stars, interactions, Ming Gua. */
  analysis: ChartAnalysis
  /** Conception, Breath, Life and Body palaces. */
  palaces: Palace[]
  notes: string[]
}

export const naYinOf = (gz: string): string => (LunarUtil.NAYIN as Record<string, string>)[gz] ?? ''

const ROLES = ['main', 'middle', 'residual'] as const

function hiddenFor(branch: Branch, dm: Stem): HiddenStem[] {
  return BRANCH_INFO[branch].hidden.map((s, i) => ({
    stem: s,
    element: STEM_INFO[s].element,
    tenGod: tenGod(dm, s),
    role: ROLES[i],
  }))
}

export function computeChart(input: ChartInput): ChartResult {
  const notes: string[] = []
  const timeKnown = input.time !== null
  const clock = input.time ?? { hour: 12, minute: 0 }
  if (!timeKnown) notes.push('Birth time unknown: hour pillar left out; noon used for the other pillars.')

  const local: LocalDateTime = { ...input.date, ...clock }
  const utc = localToUtc(local, input.timeZone)
  const zoneOffset = zoneOffsetMinutes(input.timeZone, utc)

  // Day and hour pillars follow the local (optionally true-solar) clock.
  let pillarOffset = zoneOffset
  if (input.useTrueSolarTime) {
    if (input.longitude === undefined) {
      notes.push('True solar time needs a longitude; clock time used instead.')
    } else {
      pillarOffset = trueSolarOffsetMinutes(input.longitude, utc)
    }
  }
  const used = utcToFixedOffset(utc, pillarOffset)
  const sect = input.ziHourRule === 'next-day' ? 1 : 2

  const localEc = Solar.fromYmdHms(used.year, used.month, used.day, used.hour, used.minute, used.second)
    .getLunar()
    .getEightChar()
  localEc.setSect(sect)

  // Year and month pillars change at solar terms, which are fixed instants.
  // lunar-typescript reckons solar terms in Beijing time (UTC+8), so read the instant there.
  const bj = utcToFixedOffset(utc, 480)
  const bjLunar = Solar.fromYmdHms(bj.year, bj.month, bj.day, bj.hour, bj.minute, bj.second).getLunar()
  const bjEc = bjLunar.getEightChar()
  bjEc.setSect(sect)

  const dayGz = splitGanZhi(localEc.getDay())
  const dm = dayGz.stem

  const raw: { key: Pillar['key']; gz: string; naYin: string }[] = [
    { key: 'year', gz: bjEc.getYear(), naYin: bjEc.getYearNaYin() },
    { key: 'month', gz: bjEc.getMonth(), naYin: bjEc.getMonthNaYin() },
    { key: 'day', gz: localEc.getDay(), naYin: localEc.getDayNaYin() },
  ]
  if (timeKnown) raw.push({ key: 'hour', gz: localEc.getTime(), naYin: localEc.getTimeNaYin() })

  const pillars: Pillar[] = raw.map(({ key, gz, naYin }) => {
    const { stem, branch } = splitGanZhi(gz)
    return {
      key,
      stem,
      branch,
      stemElement: STEM_INFO[stem].element,
      branchElement: BRANCH_INFO[branch].element,
      stemTenGod: key === 'day' ? null : tenGod(dm, stem),
      hidden: hiddenFor(branch, dm),
      naYin,
      lifeStage: lifeStage(dm, branch),
    }
  })

  const simple = pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch }))
  const analysis = analyseChart(simple, { gender: input.gender, birthYear: input.date.year, lifeStage })
  const elements = scoreElements(pillars, analysis)

  const yun = bjEc.getYun(input.gender === 'female' ? 0 : 1, 1)
  const birthYear = input.date.year
  const start = yun.getStartSolar()
  const luck: ChartResult['luck'] = {
    forward: yun.isForward(),
    startDate: { year: start.getYear(), month: start.getMonth(), day: start.getDay() },
    startAfter: { years: yun.getStartYear(), months: yun.getStartMonth(), days: yun.getStartDay() },
    pillars: yun
      .getDaYun(9)
      .slice(1)
      .map((d) => {
        const { stem, branch } = splitGanZhi(d.getGanZhi())
        return {
          index: d.getIndex(),
          stem,
          branch,
          stemTenGod: tenGod(dm, stem),
          branchTenGod: tenGod(dm, BRANCH_INFO[branch].hidden[0]),
          startYear: d.getStartYear(),
          endYear: d.getEndYear(),
          startAge: d.getStartYear() - birthYear,
        }
      }),
  }
  if (!timeKnown) notes.push('Luck pillar start date is approximate because the birth time is unknown.')

  return {
    input,
    utcMillis: utc,
    usedLocalTime: { year: used.year, month: used.month, day: used.day, hour: used.hour, minute: used.minute },
    solarCorrectionMinutes: Math.round(pillarOffset - zoneOffset),
    pillars,
    dayMaster: { stem: dm, element: STEM_INFO[dm].element, polarity: STEM_INFO[dm].polarity },
    elements,
    luck,
    analysis,
    palaces: palacesOf(simple, naYinOf),
    notes,
  }
}

function scoreElements(pillars: Pillar[], analysis: ChartAnalysis): ElementScore[] {
  // Visible count: the stems and branches you can see. Weighted: the 10-point scheme in shared/analysis.
  const count = Object.fromEntries(ELEMENTS.map((e) => [e, 0])) as Record<Element, number>
  for (const p of pillars) {
    count[p.stemElement] += 1
    count[p.branchElement] += 1
  }
  return analysis.elements.map((e) => ({ element: e.key, count: count[e.key], weighted: e.points, percent: Math.round(e.percent * 10) / 10 }))
}

// Twelve life stages (长生十二宫) of the Day Master in a branch.
const LIFE_STAGES = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养']
const CHANG_SHENG: Record<Stem, Branch> = {
  甲: '亥',
  乙: '午',
  丙: '寅',
  丁: '酉',
  戊: '寅',
  己: '酉',
  庚: '巳',
  辛: '子',
  壬: '申',
  癸: '卯',
}
const BRANCH_ORDER: Branch[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

export function lifeStage(dm: Stem, branch: Branch): string {
  const start = BRANCH_ORDER.indexOf(CHANG_SHENG[dm])
  const at = BRANCH_ORDER.indexOf(branch)
  const yang = STEM_INFO[dm].polarity === 'Yang'
  const steps = yang ? (at - start + 12) % 12 : (start - at + 12) % 12
  return LIFE_STAGES[steps]
}

export const LIFE_STAGE_EN: Record<string, string> = {
  长生: 'Birth',
  沐浴: 'Bath',
  冠带: 'Cap & Belt',
  临官: 'Coming of Age',
  帝旺: 'Peak',
  衰: 'Decline',
  病: 'Sickness',
  死: 'Death',
  墓: 'Tomb',
  绝: 'Extinction',
  胎: 'Conception',
  养: 'Nurture',
}
