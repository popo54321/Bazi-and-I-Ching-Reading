import * as S from 'suriyayatra'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { artTimeOf, type ThaiDayStart } from '../../chart/engine/artTime.ts'
import { zoneOffsetMinutes } from '../../chart/engine/time.ts'
import { addDays, dateAtOffset, pad2, type YMD } from '../../core/time/index.ts'

export type Body = S.Body
export type DayPlanet = S.DayPlanet
export type { YMD } from '../../core/time/index.ts'

export const BODY_EN: Record<Body, string> = {
  sun: 'Sun',
  moon: 'Moon',
  mars: 'Mars',
  mercury: 'Mercury',
  jupiter: 'Jupiter',
  venus: 'Venus',
  saturn: 'Saturn',
  rahu: 'Rahu',
  ketu: 'Ketu',
  uranus: 'Uranus',
}
export const ANIMAL_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
export const SIGN_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
/** Thai numerals used on a Thai chart, 0 for Uranus. */
export const THAI_DIGIT = ['๐', '๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙']
export const DAY_PLANET_BODY: Record<DayPlanet, Body> = { 1: 'sun', 2: 'moon', 3: 'mars', 4: 'mercury', 5: 'jupiter', 6: 'venus', 7: 'saturn', 8: 'rahu' }
export const DAY_PLANET_TH: Record<DayPlanet, string> = { 1: 'อาทิตย์', 2: 'จันทร์', 3: 'อังคาร', 4: 'พุธ', 5: 'พฤหัสบดี', 6: 'ศุกร์', 7: 'เสาร์', 8: 'ราหู' }
export const DAY_PLANET_EN: Record<DayPlanet, string> = { 1: 'Sun', 2: 'Moon', 3: 'Mars', 4: 'Mercury', 5: 'Jupiter', 6: 'Venus', 7: 'Saturn', 8: 'Rahu' }

export interface ThaiPlanet {
  key: Body
  num: number
  th: string
  en: string
  sign: number
  degree: number
  minute: number
  longitude: number
  house?: number
  nakshatra: S.Nakshatra
  navamsa: number
  dignities: S.DignityKey[]
  retrograde: boolean
}

export interface HouseInfo {
  house: number
  sign: number
  lord: DayPlanet
  lordHouse: number
  direction: S.Direction
  bodies: Body[]
}

export interface ThaiChart {
  timeKnown: boolean
  /** 'place' when worked out from the birth place, 'bangkok' when Bangkok sunrise was assumed */
  lagnaFrom?: 'place' | 'bangkok'
  lagna?: { sign: number; degree: number; minute: number; longitude: number; nakshatra: S.Nakshatra; navamsa: number }
  planets: ThaiPlanet[]
  natal?: S.NatalChart
  houses?: HouseInfo[]
  aspects?: S.ChartAspect[]
  tanusesh?: DayPlanet
  weekday: S.BirthWeekday
  /** When the birth day was taken to start, on the birth clock (minutes after midnight). */
  dayStart: { rule: ThaiDayStart; minute: number; note?: string }
  taksa: Record<S.TaksaPlace, DayPlanet>
  lunar: ReturnType<typeof S.toThaiLunar>
  animal: string
  animalEn: string
  be: number
  cs: number
  birth: YMD
  at: S.Moment
  age: number
  maha: S.MahaTaksaNow
  mahaRound: { lord: DayPlanet; start: YMD; end: YMD; startAge: number }[]
  taksaYear: S.TaksaTransitYear
  today: YMD
}

export const fmtThaiDeg = (p: { sign: number; degree: number; minute: number }) => `${p.degree}°${pad2(p.minute)}′ ${SIGN_EN[p.sign]} (${S.SIGN_TH[p.sign]})`

/** Thai calendar date (UTC+7) of a moment in time. */
export function thaiDateOf(ms: number): YMD & { hour: number; minute: number } {
  const d = dateAtOffset(ms, 7)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(), hour: d.getUTCHours(), minute: d.getUTCMinutes() }
}

const ord = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`
/** Thai lunar date in plain English, e.g. "5th day of the waxing moon, 5th month". */
export function lunarEn(l: { day: number; phase: string; month: number; secondEighth?: boolean }): string {
  return `${ord(l.day)} day of the ${l.phase} moon, ${l.secondEighth ? 'second 8th' : ord(l.month)} month`
}

/**
 * When the Thai birth day starts, on the birth clock: 06:00 by the textbook (ตำราพื้นฐาน),
 * sunrise at the birth place, or midnight as the calendar counts it (Birth details).
 */
export function thaiDayStart(base: ChartResult): ThaiChart['dayStart'] {
  const rule = artTimeOf(base.input).thaiDayStart
  if (rule === 'midnight') return { rule, minute: 0 }
  if (rule === 'sunrise') {
    const { latitude, longitude, timeZone } = base.input
    const sr = latitude != null && longitude != null ? S.sunriseMinute(base.input.date, latitude, longitude) : null
    // suriyayatra gives sunrise on its UTC+06:42 clock; move it to the birth place's clock.
    if (sr != null) return { rule, minute: Math.round(sr + zoneOffsetMinutes(timeZone, base.utcMillis) - 402) }
    return { rule, minute: 360, note: 'Sunrise needs the birth place, so 06:00 was used.' }
  }
  return { rule, minute: 360 }
}

export function thaiChart(base: ChartResult, today: Date = new Date()): ThaiChart {
  const { input } = base
  const timeKnown = !!input.time
  const local: YMD = input.date
  // Planets follow the real moment of birth, read on the Thai clock. With no time, use noon local.
  const t = thaiDateOf(base.utcMillis)
  const at = S.fromThaiTime({ year: t.year, month: t.month, day: t.day }, t.hour, t.minute)
  const dayStart = thaiDayStart(base)
  const weekday = timeKnown ? S.birthWeekday(local, input.time!.hour, input.time!.minute, dayStart.minute) : S.birthWeekday(local, 12, 0)

  let natal: S.NatalChart | undefined
  let lagnaFrom: ThaiChart['lagnaFrom']
  if (timeKnown) {
    const day = S.momentDate(at)
    const ymd = { year: day.year, month: day.month, day: day.day }
    let sunrise: number | null = null
    if (input.latitude != null && input.longitude != null) {
      sunrise = S.sunriseMinute(ymd, input.latitude, input.longitude)
      if (sunrise != null) lagnaFrom = 'place'
    } else if (input.timeZone === 'Asia/Bangkok') {
      sunrise = S.provinceSunrise(10, ymd)
      lagnaFrom = 'bangkok'
    }
    if (sunrise != null && sunrise >= 0 && sunrise < 1440) natal = S.natalChart({ at, sunrise })
    else lagnaFrom = undefined
  }

  const pos = natal ? null : S.positions(at)
  const retro = new Set(S.RETROGRADE_BODIES.filter((b) => S.isRetrograde(b, local)))
  const planets: ThaiPlanet[] = S.BODIES.map((key) => {
    const p = natal ? natal.bodies[key] : pos![key]
    return {
      key,
      num: S.BODY_NUMBER[key],
      th: S.BODY_TH[key],
      en: BODY_EN[key],
      sign: p.sign,
      degree: p.degree,
      minute: p.minute,
      longitude: p.longitude,
      house: natal ? natal.bodies[key].house : undefined,
      nakshatra: natal ? natal.bodies[key].nakshatra : S.nakshatra(p.longitude),
      navamsa: (natal ? natal.bodies[key].navamsa : S.navamsa(p.longitude)).sign,
      dignities: S.dignities(key, p.sign),
      retrograde: key === 'rahu' || key === 'ketu' ? false : retro.has(key as never),
    }
  })

  let houses: HouseInfo[] | undefined
  if (natal) {
    const dirs = S.houseDirections(natal)
    houses = dirs.map((d) => ({
      house: d.house,
      sign: (natal!.ascendant.sign + d.house - 1) % 12,
      lord: d.lord,
      lordHouse: natal!.bodies[DAY_PLANET_BODY[d.lord]].house,
      direction: d.direction,
      bodies: planets.filter((p) => p.house === d.house).map((p) => p.key),
    }))
  }

  const todayYmd = thaiDateOf(today.getTime())
  const todayD: YMD = { year: todayYmd.year, month: todayYmd.month, day: todayYmd.day }
  const lunar = S.toThaiLunar(local)
  const age = S.runningAge(local, todayD)
  const birthPlanet = weekday.planet
  const round = S.mahaTaksaRound(birthPlanet)
  const jdn0 = S.toJdn(local)
  const mahaRound = round
    .filter((r, i, a) => i === 0 || r.lord !== a[i - 1].lord)
    .map((r) => {
      const last = round.filter((x) => x.lord === r.lord).at(-1)!
      const mid = S.fromJdn(jdn0 + Math.round((((r.start + last.end) / 2) / 360) * 365.2422))
      const span = S.mahaTaksa(birthPlanet, local, mid).lord
      return { lord: r.lord, start: span.start, end: span.end, startAge: span.startAge.years }
    })

  return {
    timeKnown,
    lagnaFrom,
    lagna: natal
      ? {
          sign: natal.ascendant.sign,
          degree: natal.ascendant.degree,
          minute: natal.ascendant.minute,
          longitude: natal.ascendant.longitude,
          nakshatra: natal.ascendant.nakshatra,
          navamsa: natal.ascendant.navamsa.sign,
        }
      : undefined,
    planets,
    natal,
    houses,
    aspects: natal ? S.chartAspects(natal) : undefined,
    tanusesh: natal ? S.tanusesh(natal) : undefined,
    weekday,
    dayStart,
    taksa: S.taksa(birthPlanet),
    lunar,
    animal: S.yearAnimal(local).th,
    animalEn: ANIMAL_EN[S.yearAnimal(local).index],
    be: local.year + 543,
    cs: lunar.cs,
    birth: local,
    at,
    age,
    maha: S.mahaTaksa(birthPlanet, local, todayD),
    mahaRound,
    taksaYear: S.taksaTransitYear(birthPlanet, age),
    today: todayD,
  }
}

/**
 * The ดาวเสวยอายุ chapter in force today, the one after it (none after the last of the 108
 * years) and each chapter's age at its end, from the round in `mahaRound`.
 */
export function mahaNowNext(c: ThaiChart) {
  const ends = c.mahaRound.map((_, i) => c.mahaRound[i + 1]?.startAge ?? 108)
  const index = c.mahaRound.findIndex((r) => r.lord === c.maha.lord.planet)
  return { index, now: c.mahaRound[index], next: index >= 0 ? c.mahaRound[index + 1] : undefined, ends }
}

export function upcomingTransits(c: ThaiChart, months = 6): S.TransitHighlight[] {
  if (!c.natal) return []
  return S.transitHighlights(c.natal, c.today, addDays(c.today, Math.round(months * 30.4)))
}

export function rasiSvg(c: ThaiChart, transitOn?: YMD): string | null {
  if (!c.natal) return null
  return S.rasiChartSvg(c.natal, {
    size: 420,
    rulers: true,
    houses: true,
    tanusesh: true,
    retrograde: c.planets.filter((p) => p.retrograde).map((p) => p.key),
    transit: transitOn ? S.positions(transitOn) : null,
    colors: { canvas: 'none', background: '#fffdf7', lagna: '#a8281e', transit: '#1f4f8a' },
    watermark: false,
  })
}

export { S }
