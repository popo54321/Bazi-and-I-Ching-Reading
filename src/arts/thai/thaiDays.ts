import { S, type DayPlanet, type YMD } from './thai.ts'
import { daysInMonth } from '../../core/time/index.ts'

/** Minutes between the Thai astrological clock (UTC+06:42) and Thai time (UTC+07:00). */
export const THAI_CLOCK_SHIFT = 18
export const thaiTime = (minute: number) => {
  const m = Math.round(minute + THAI_CLOCK_SHIFT)
  const mm = ((m % 1440) + 1440) % 1440
  return `${String(Math.floor(mm / 60)).padStart(2, '0')}:${String(mm % 60).padStart(2, '0')}`
}

/** Day planet of a calendar date: 1 Sunday to 7 Saturday. */
export const dayPlanetOf = (d: YMD): DayPlanet => (S.weekday(d) + 1) as DayPlanet

export interface ThaiDay {
  date: YMD
  iso: string
  weekday: number
  planet: DayPlanet
  lunar: ReturnType<typeof S.toThaiLunar>
  rules: S.ThaiDayRules
}

export function thaiMonth(year: number, month: number): ThaiDay[] {
  const out: ThaiDay[] = []
  const n = daysInMonth(year, month)
  for (let day = 1; day <= n; day++) {
    const date = { year, month, day }
    out.push({
      date,
      iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
      weekday: S.weekday(date),
      planet: dayPlanetOf(date),
      lunar: S.toThaiLunar(date),
      rules: S.thaiDayRules(date),
    })
  }
  return out
}

const DAY_CYCLE: DayPlanet[] = [1, 6, 4, 2, 7, 5, 3]
const NIGHT_CYCLE: DayPlanet[] = [1, 5, 2, 6, 3, 7, 4]

export interface Yam {
  index: number
  night: boolean
  from: string
  to: string
  planet: DayPlanet
}

/** ยามอัฐกาล: eight watches of 1½ hours by day (06:00–18:00) and by night (18:00–06:00). */
export function yamAttakan(date: YMD): Yam[] {
  const p = dayPlanetOf(date)
  const out: Yam[] = []
  for (const night of [false, true]) {
    const cycle = night ? NIGHT_CYCLE : DAY_CYCLE
    const start = cycle.indexOf(p === 8 ? 4 : p)
    for (let i = 0; i < 8; i++) {
      const fromMin = (night ? 18 * 60 : 6 * 60) + i * 90
      const hhmm = (m: number) => `${String(Math.floor((m % 1440) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
      out.push({ index: i + 1, night, from: hhmm(fromMin), to: hhmm(fromMin + 90), planet: cycle[(start + (i % 7)) % 7] })
    }
  }
  return out
}

export type DayFeel = 'good' | 'bad' | 'neutral'
/** How a weekday planet sits in a person's ทักษา. */
export function taksaFeel(birthPlanet: DayPlanet, planet: DayPlanet): { place: S.TaksaPlace; feel: DayFeel } {
  const place = S.taksaPlace(birthPlanet, planet)
  const feel: DayFeel = place === 'ศรี' || place === 'เดช' || place === 'มนตรี' ? 'good' : place === 'กาลกิณี' ? 'bad' : 'neutral'
  return { place, feel }
}

export function dayScore(d: ThaiDay): number {
  let s = 0
  if (d.rules.kala.includes('thongchai')) s += 2
  if (d.rules.kala.includes('athibodi')) s += 1
  if (d.rules.kala.includes('ubat')) s -= 2
  if (d.rules.kala.includes('lokawinat')) s -= 3
  s += d.rules.good.length
  s -= d.rules.bans.length * 2
  s -= Math.min(d.rules.bad.length, 2) * 0.5
  return s
}
