// The Flying Star calendar: daily star, Tong Shu officer and good or bad days
// for moving, renovating and starting work.
import { almanacFor } from '../../calendar/almanac'
import { dayStar, type Star, type YMD } from '../ninestar/ninestar'
import { BRANCHES } from './flyingstars'

export type Activity = 'move' | 'renovate' | 'start'
export type Verdict = 'good' | 'neutral' | 'bad'

export const ACTIVITY_EN: Record<Activity, string> = { move: 'Moving house', renovate: 'Renovating or breaking ground', start: 'Starting work or opening' }
export const ACTIVITY_SHORT: Record<Activity, string> = { move: 'Move', renovate: 'Build', start: 'Start' }

/** Almanac words (simplified, as lunar-typescript gives them) that count for each activity. */
const WORDS: Record<Activity, string[]> = {
  move: ['移徙', '入宅'],
  renovate: ['修造', '动土'],
  start: ['开市', '交易', '立券', '开仓', '上任', '赴任'],
}

export interface FsDay {
  date: YMD
  weekday: number
  ganzhi: string
  branch: string
  /** Daily flying star in the centre (日家紫白). */
  star: Star
  officer: string
  yi: string[]
  ji: string[]
  /** The branch this day clashes. */
  clash: string
  verdicts: Record<Activity, { verdict: Verdict; reasons: string[] }>
}

function judge(a: Activity, officer: string, yi: string[], ji: string[]): { verdict: Verdict; reasons: string[] } {
  const inYi = WORDS[a].filter((w) => yi.includes(w))
  const inJi = WORDS[a].filter((w) => ji.includes(w))
  if (officer === '破') return { verdict: 'bad', reasons: ['破 Destruction day (月破): avoid important starts'] }
  if (ji.includes('诸事不宜')) return { verdict: 'bad', reasons: ['the almanac says nothing is suitable today'] }
  if (inJi.length) return { verdict: 'bad', reasons: [`the almanac says avoid ${inJi.join(', ')}`] }
  if (inYi.length) return { verdict: 'good', reasons: [`the almanac lists ${inYi.join(', ')} as suitable${officer === '闭' ? ', though it is a 閉 Close day, so keep it simple' : ''}`] }
  if (officer === '闭') return { verdict: 'neutral', reasons: ['閉 Close day: poor for new starts'] }
  if (officer === '成' || officer === '开' || (a === 'move' && officer === '定')) return { verdict: 'neutral', reasons: ['a good officer, but the almanac does not list it'] }
  return { verdict: 'neutral', reasons: [] }
}

/** A day to leave all three alone: the month breaker or a day the almanac closes to everything. */
export const avoidDay = (d: Pick<FsDay, 'officer' | 'ji'>) => d.officer === '破' || d.ji.includes('诸事不宜')

export function fsDay(d: YMD): FsDay {
  const a = almanacFor(d.year, d.month, d.day)
  const verdicts = {
    move: judge('move', a.officer, a.yi, a.ji),
    renovate: judge('renovate', a.officer, a.yi, a.ji),
    start: judge('start', a.officer, a.yi, a.ji),
  }
  const ganzhi = dayGanzhi(d)
  return {
    date: d,
    weekday: new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay(),
    ganzhi,
    branch: ganzhi[1],
    star: dayStar(d),
    officer: a.officer,
    yi: a.yi,
    ji: a.ji,
    clash: a.clashBranch,
    verdicts,
  }
}

const STEMS = '甲乙丙丁戊己庚辛壬癸'
/** Day stem and branch, counted from a known 甲子 day (16 December 2026). */
export function dayGanzhi(d: YMD): string {
  const n = Math.floor(Date.UTC(d.year, d.month - 1, d.day) / 86400000) - Math.floor(Date.UTC(2026, 11, 16) / 86400000)
  const i = ((n % 60) + 60) % 60
  return STEMS[i % 10] + BRANCHES[i % 12]
}

export function fsMonth(year: number, month: number): FsDay[] {
  const n = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return Array.from({ length: n }, (_, i) => fsDay({ year, month, day: i + 1 }))
}

/** A day clashes a person when its branch is opposite their year branch. */
export const clashesPerson = (d: FsDay, yearBranch: string) => d.clash === yearBranch
