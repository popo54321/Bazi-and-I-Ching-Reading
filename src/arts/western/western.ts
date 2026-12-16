// Western (tropical) natal chart: planets, angles, houses, aspects, dignities,
// balances, progressions and current transits.
import { angles, houseOf, houses, moonPhase, norm, place, placePoint, BODIES, SIGNS, type HouseSystem, type Placed, type Point, type Sign } from '../../astro/ephemeris.ts'

export const POINTS: Point[] = [...BODIES, 'Node', 'Lilith']

export type ElementW = 'Fire' | 'Earth' | 'Air' | 'Water'
export type Modality = 'Cardinal' | 'Fixed' | 'Mutable'
export const SIGN_ELEMENT: Record<Sign, ElementW> = {
  Aries: 'Fire', Leo: 'Fire', Sagittarius: 'Fire', Taurus: 'Earth', Virgo: 'Earth', Capricorn: 'Earth',
  Gemini: 'Air', Libra: 'Air', Aquarius: 'Air', Cancer: 'Water', Scorpio: 'Water', Pisces: 'Water',
}
export const SIGN_MODALITY: Record<Sign, Modality> = {
  Aries: 'Cardinal', Cancer: 'Cardinal', Libra: 'Cardinal', Capricorn: 'Cardinal', Taurus: 'Fixed', Leo: 'Fixed',
  Scorpio: 'Fixed', Aquarius: 'Fixed', Gemini: 'Mutable', Virgo: 'Mutable', Sagittarius: 'Mutable', Pisces: 'Mutable',
}
/** Traditional rulers, with modern rulers where they differ. */
export const RULER: Record<Sign, { traditional: Point; modern?: Point }> = {
  Aries: { traditional: 'Mars' }, Taurus: { traditional: 'Venus' }, Gemini: { traditional: 'Mercury' }, Cancer: { traditional: 'Moon' },
  Leo: { traditional: 'Sun' }, Virgo: { traditional: 'Mercury' }, Libra: { traditional: 'Venus' }, Scorpio: { traditional: 'Mars', modern: 'Pluto' },
  Sagittarius: { traditional: 'Jupiter' }, Capricorn: { traditional: 'Saturn' }, Aquarius: { traditional: 'Saturn', modern: 'Uranus' }, Pisces: { traditional: 'Jupiter', modern: 'Neptune' },
}
const EXALT: Partial<Record<Point, Sign>> = { Sun: 'Aries', Moon: 'Taurus', Mercury: 'Virgo', Venus: 'Pisces', Mars: 'Capricorn', Jupiter: 'Cancer', Saturn: 'Libra' }
const opposite = (s: Sign) => SIGNS[(SIGNS.indexOf(s) + 6) % 12]

export type Dignity = 'domicile' | 'exaltation' | 'detriment' | 'fall'
export function dignity(p: Point, s: Sign): Dignity | null {
  const rules = (SIGNS as readonly Sign[]).filter((x) => RULER[x].traditional === p || RULER[x].modern === p)
  if (rules.includes(s)) return 'domicile'
  if (EXALT[p] === s) return 'exaltation'
  if (rules.some((r) => opposite(r) === s)) return 'detriment'
  if (EXALT[p] && opposite(EXALT[p]!) === s) return 'fall'
  return null
}

export const ASPECTS = [
  { name: 'Conjunction', angle: 0, orb: 8, nature: 'blend', glyph: '☌' },
  { name: 'Opposition', angle: 180, orb: 8, nature: 'tension', glyph: '☍' },
  { name: 'Trine', angle: 120, orb: 7, nature: 'harmony', glyph: '△' },
  { name: 'Square', angle: 90, orb: 7, nature: 'tension', glyph: '□' },
  { name: 'Sextile', angle: 60, orb: 5, nature: 'harmony', glyph: '⚹' },
  { name: 'Quincunx', angle: 150, orb: 3, nature: 'adjust', glyph: '⚻' },
] as const
export type AspectName = (typeof ASPECTS)[number]['name']

export interface Aspect {
  a: Point | 'Ascendant' | 'Midheaven'
  b: Point | 'Ascendant' | 'Midheaven'
  name: AspectName
  glyph: string
  nature: 'blend' | 'tension' | 'harmony' | 'adjust'
  orb: number
  applying: boolean
}

type Item = { key: Point | 'Ascendant' | 'Midheaven'; lon: number; speed: number }
const LUMINARY = new Set(['Sun', 'Moon'])

export function findAspects(items: Item[], others?: Item[], orbScale = 1): Aspect[] {
  const out: Aspect[] = []
  const pairs: [Item, Item][] = []
  if (others) for (const x of items) for (const y of others) pairs.push([x, y])
  else for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) pairs.push([items[i], items[j]])
  for (const [x, y] of pairs) {
    if ((x.key === 'Node' || x.key === 'Lilith') && (y.key === 'Node' || y.key === 'Lilith')) continue
    const sep = Math.abs(((x.lon - y.lon + 540) % 360) - 180)
    for (const asp of ASPECTS) {
      let orb = asp.orb + (LUMINARY.has(x.key) || LUMINARY.has(y.key) ? 2 : 0)
      if (x.key === 'Node' || y.key === 'Node' || x.key === 'Lilith' || y.key === 'Lilith') orb = Math.min(orb, 3)
      orb *= orbScale
      const d = Math.abs(180 - sep - (180 - asp.angle))
      if (d <= orb) {
        const later = Math.abs(((x.lon + x.speed / 24 - (y.lon + y.speed / 24) + 540) % 360) - 180)
        out.push({ a: x.key, b: y.key, name: asp.name, glyph: asp.glyph, nature: asp.nature, orb: Math.round(d * 100) / 100, applying: Math.abs(later - asp.angle) < d })
        break
      }
    }
  }
  return out.sort((p, q) => p.orb - q.orb)
}

export interface PlanetRow extends Placed {
  key: Point
  house: number | null
  dignity: Dignity | null
}

export interface WesternChart {
  utc: Date
  timeKnown: boolean
  placeKnown: boolean
  planets: PlanetRow[]
  asc: Placed | null
  mc: Placed | null
  cusps: number[] | null
  houseSystem: HouseSystem | null
  aspects: Aspect[]
  elements: Record<ElementW, number>
  modalities: Record<Modality, number>
  hemispheres: { above: number; below: number; east: number; west: number } | null
  chartRuler: Point | null
  fortune: Placed | null
  dayChart: boolean | null
  moonPhase: { angle: number; name: string; illumination: number }
}

const WEIGHT: Partial<Record<Point, number>> = { Sun: 3, Moon: 3, Mercury: 2, Venus: 2, Mars: 2, Jupiter: 1, Saturn: 1, Uranus: 0.5, Neptune: 0.5, Pluto: 0.5 }

export function westernChart(utcMillis: number, opts: { timeKnown: boolean; latitude?: number; longitude?: number; houseSystem?: HouseSystem }): WesternChart {
  const d = new Date(utcMillis)
  const placeKnown = opts.latitude !== undefined && opts.longitude !== undefined
  const withHouses = opts.timeKnown && placeKnown
  const ang = withHouses ? angles(d, opts.latitude!, opts.longitude!) : null
  const hs = ang ? houses(ang, opts.latitude!, opts.houseSystem ?? 'placidus') : null
  const planets: PlanetRow[] = POINTS.map((key) => {
    const p = placePoint(key, d)
    return { key, ...p, house: hs ? houseOf(p.lon, hs.cusps) : null, dignity: dignity(key, p.sign) }
  })
  const items: Item[] = planets.filter((p) => opts.timeKnown || p.key !== 'Moon' || true).map((p) => ({ key: p.key, lon: p.lon, speed: p.speed }))
  if (ang) items.push({ key: 'Ascendant', lon: ang.asc, speed: 0 }, { key: 'Midheaven', lon: ang.mc, speed: 0 })
  const elements: Record<ElementW, number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 }
  const modalities: Record<Modality, number> = { Cardinal: 0, Fixed: 0, Mutable: 0 }
  for (const p of planets) {
    const w = WEIGHT[p.key] ?? 0
    elements[SIGN_ELEMENT[p.sign]] += w
    modalities[SIGN_MODALITY[p.sign]] += w
  }
  if (ang) {
    const s = place(ang.asc).sign
    elements[SIGN_ELEMENT[s]] += 3
    modalities[SIGN_MODALITY[s]] += 3
  }
  let hemispheres: WesternChart['hemispheres'] = null
  let dayChart: boolean | null = null
  let fortune: Placed | null = null
  if (hs && ang) {
    hemispheres = { above: 0, below: 0, east: 0, west: 0 }
    for (const p of planets.filter((x) => BODIES.includes(x.key as never))) {
      const h = p.house!
      if (h >= 7) hemispheres.above++
      else hemispheres.below++
      if (h >= 10 || h <= 3) hemispheres.east++
      else hemispheres.west++
    }
    const sun = planets[0]
    const moon = planets[1]
    dayChart = sun.house! >= 7
    fortune = place(dayChart ? ang.asc + moon.lon - sun.lon : ang.asc + sun.lon - moon.lon)
  }
  const ascP = ang ? place(ang.asc) : null
  return {
    utc: d,
    timeKnown: opts.timeKnown,
    placeKnown,
    planets,
    asc: ascP,
    mc: ang ? place(ang.mc) : null,
    cusps: hs?.cusps ?? null,
    houseSystem: hs?.system ?? null,
    aspects: findAspects(items),
    elements,
    modalities,
    hemispheres,
    chartRuler: ascP ? RULER[ascP.sign].traditional : null,
    fortune,
    dayChart,
    moonPhase: moonPhase(d),
  }
}

/** Planets at another moment aspecting the natal chart (transits), tight orbs. */
export function transits(natal: WesternChart, at: Date): Aspect[] {
  const now: Item[] = (['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Node'] as Point[]).map((k) => {
    const p = placePoint(k, at)
    return { key: k, lon: p.lon, speed: p.speed }
  })
  const base: Item[] = natal.planets.filter((p) => p.key !== 'Lilith').map((p) => ({ key: p.key, lon: p.lon, speed: 0 }))
  if (natal.asc) base.push({ key: 'Ascendant', lon: natal.asc.lon, speed: 0 }, { key: 'Midheaven', lon: natal.mc!.lon, speed: 0 })
  return findAspects(now, base, 0.25).filter((a) => a.name !== 'Quincunx')
}

/** Secondary progressions: one day after birth for each year of life. */
export function progressed(natal: WesternChart, at: Date): { sun: Placed; moon: Placed; age: number } {
  const age = (at.getTime() - natal.utc.getTime()) / (365.2422 * 86400000)
  const d = new Date(natal.utc.getTime() + age * 86400000)
  return { sun: placePoint('Sun', d), moon: placePoint('Moon', d), age }
}

/** Dates of Saturn and Jupiter returning to their natal places (to within a day). */
export function returns(natal: WesternChart, body: 'Saturn' | 'Jupiter', fromYear: number, toYear: number): Date[] {
  const target = natal.planets.find((p) => p.key === body)!.lon
  const out: Date[] = []
  const step = 5 * 86400000
  let t = Date.UTC(fromYear, 0, 1)
  const end = Date.UTC(toYear, 11, 31)
  let prev = norm(placePoint(body, new Date(t)).lon - target + 180) - 180
  for (t += step; t < end; t += step) {
    const cur = norm(placePoint(body, new Date(t)).lon - target + 180) - 180
    if (Math.sign(cur) !== Math.sign(prev) && Math.abs(cur - prev) < 20) out.push(new Date(t))
    prev = cur
  }
  return out
}
