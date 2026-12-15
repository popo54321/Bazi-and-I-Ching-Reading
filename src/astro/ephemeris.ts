// Planet positions, angles and houses from astronomy-engine (geocentric, apparent,
// ecliptic of date). Accurate to well under a minute of arc for 1800 to 2200.
import * as A from 'astronomy-engine'

export const BODIES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as const
export type Body = (typeof BODIES)[number]
export type Point = Body | 'Node' | 'Lilith'

export const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const
export type Sign = (typeof SIGNS)[number]
export const SIGN_GLYPH: Record<Sign, string> = {
  Aries: '♈', Taurus: '♉', Gemini: '♊', Cancer: '♋', Leo: '♌', Virgo: '♍', Libra: '♎', Scorpio: '♏', Sagittarius: '♐', Capricorn: '♑', Aquarius: '♒', Pisces: '♓',
}
export const POINT_GLYPH: Record<Point, string> = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀', Mars: '♂', Jupiter: '♃', Saturn: '♄', Uranus: '♅', Neptune: '♆', Pluto: '♇', Node: '☊', Lilith: '⚸',
}

const rad = Math.PI / 180
export const norm = (x: number) => ((x % 360) + 360) % 360

export interface Placed {
  lon: number
  sign: Sign
  signIndex: number
  degree: number
  minute: number
  /** Degrees per day; negative when retrograde. */
  speed: number
  retrograde: boolean
}

export function place(lon: number, speed = 0): Placed {
  const l = norm(lon)
  const signIndex = Math.floor(l / 30)
  const within = l - signIndex * 30
  let degree = Math.floor(within)
  let minute = Math.round((within - degree) * 60)
  if (minute === 60) {
    degree += 1
    minute = 0
  }
  return { lon: l, sign: SIGNS[signIndex], signIndex, degree, minute, speed, retrograde: speed < 0 }
}

export const fmtDeg = (p: { degree: number; minute: number; sign: Sign }) => `${p.degree}°${String(p.minute).padStart(2, '0')}′ ${p.sign}`

/** Julian centuries from J2000 (TT approximated by UT; under a minute of arc of difference here). */
const centuries = (d: Date) => (d.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525

export function obliquity(d: Date): number {
  const T = centuries(d)
  return 23.4392911 - 0.0130042 * T - 1.64e-7 * T * T + 5.036e-7 * T * T * T
}

function bodyLon(body: Body, d: Date): number {
  const v = A.GeoVector(body as A.Body, d, true)
  return A.Ecliptic(v).elon
}

/** Mean lunar node (North Node, Rahu) longitude of date. */
export function meanNode(d: Date): number {
  const T = centuries(d)
  return norm(125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000)
}

/** Mean lunar apogee (Black Moon Lilith). */
export function meanLilith(d: Date): number {
  const T = centuries(d)
  return norm(83.3532465 + 4069.0137287 * T - 0.01032 * T * T - (T * T * T) / 80053)
}

export function pointLon(p: Point, d: Date): number {
  if (p === 'Node') return meanNode(d)
  if (p === 'Lilith') return meanLilith(d)
  return bodyLon(p, d)
}

export function placePoint(p: Point, d: Date): Placed {
  const day = 86400000
  const before = pointLon(p, new Date(d.getTime() - day / 2))
  const after = pointLon(p, new Date(d.getTime() + day / 2))
  let speed = after - before
  if (speed > 180) speed -= 360
  if (speed < -180) speed += 360
  return place(pointLon(p, d), speed)
}

export interface Angles {
  asc: number
  mc: number
  armc: number
  obliquity: number
}

export function angles(d: Date, latitude: number, longitude: number): Angles {
  const eps = obliquity(d) * rad
  const lst = norm(A.SiderealTime(d) * 15 + longitude)
  const r = lst * rad
  const phi = latitude * rad
  const mc = norm(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(eps)) / rad)
  let asc = norm(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / rad)
  // The ascendant must lie in the eastern half, within 180° after the MC.
  if (norm(asc - mc) > 180) asc = norm(asc + 180)
  return { asc, mc, armc: lst, obliquity: eps / rad }
}

export type HouseSystem = 'placidus' | 'whole' | 'equal'

function lonFromRA(ra: number, eps: number): number {
  return norm(Math.atan2(Math.sin(ra * rad), Math.cos(ra * rad) * Math.cos(eps * rad)) / rad)
}

/** Twelve house cusps (index 0 = 1st house). Placidus falls back to equal houses near the poles. */
export function houses(ang: Angles, latitude: number, system: HouseSystem): { cusps: number[]; system: HouseSystem } {
  const { asc, mc, armc, obliquity: eps } = ang
  if (system === 'whole') {
    const start = Math.floor(asc / 30) * 30
    return { cusps: Array.from({ length: 12 }, (_, i) => norm(start + i * 30)), system }
  }
  if (system === 'equal' || Math.abs(latitude) >= 66) {
    return { cusps: Array.from({ length: 12 }, (_, i) => norm(asc + i * 30)), system: 'equal' }
  }
  const phi = latitude * rad
  const cusp = (f: number, upper: boolean) => {
    let lon = lonFromRA(armc + (upper ? f * 90 : 180 - f * 90), eps)
    for (let i = 0; i < 30; i++) {
      const dec = Math.asin(Math.sin(eps * rad) * Math.sin(lon * rad))
      const x = Math.tan(phi) * Math.tan(dec)
      const ad = Math.asin(Math.max(-1, Math.min(1, x))) / rad
      const ra = upper ? armc + f * (90 + ad) : armc + 180 - f * (90 - ad)
      const next = lonFromRA(ra, eps)
      if (Math.abs(next - lon) < 1e-7) return next
      lon = next
    }
    return lon
  }
  const c11 = cusp(1 / 3, true)
  const c12 = cusp(2 / 3, true)
  const c2 = cusp(2 / 3, false)
  const c3 = cusp(1 / 3, false)
  const c = [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12]
  return { cusps: c, system: 'placidus' }
}

/** House (1 to 12) a longitude falls in. */
export function houseOf(lon: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const a = cusps[i]
    const b = cusps[(i + 1) % 12]
    const span = norm(b - a)
    if (norm(lon - a) < span) return i + 1
  }
  return 1
}

/** Moon phase angle (0 new, 180 full) and its name. */
export function moonPhase(d: Date): { angle: number; name: string; illumination: number } {
  const angle = A.MoonPhase(d)
  const names = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent']
  const name = names[Math.floor(norm(angle + 22.5) / 45) % 8]
  return { angle, name, illumination: Math.round(((1 - Math.cos(angle * rad)) / 2) * 100) }
}

export function sunTimes(d: Date, latitude: number, longitude: number): { rise: Date | null; set: Date | null } {
  const obs = new A.Observer(latitude, longitude, 0)
  const start = new Date(d.getTime())
  const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, start, 1)
  const set = A.SearchRiseSet(A.Body.Sun, obs, -1, start, 1)
  return { rise: rise?.date ?? null, set: set?.date ?? null }
}

export { A }
