// Vedic (Parashari) astrology: sidereal positions with the Lahiri (Chitrapaksha)
// ayanamsa, lagna, whole-sign houses, D1 / D9 / D10, nakshatras, dignities,
// Vimshottari dasha and the birth panchang.
//
// Positions come from astronomy-engine through src/astro/ephemeris.ts (true
// ecliptic and equinox of date). The ayanamsa follows Swiss Ephemeris "Lahiri"
// (SE_SIDM_LAHIRI): 23°15′00.658″ at 21 March 1956 0h TT (true, with nutation),
// carried forward with IAU 2006 general precession. Checked against swetest
// (astro.com) to within a second of arc for 1935 and 1994.
import { A, meanNode, norm, pointLon } from '../../astro/ephemeris.ts'

export const GRAHAS = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'] as const
export type Graha = (typeof GRAHAS)[number]
export const SEVEN: Graha[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']

export const GRAHA_SA: Record<Graha, string> = { Sun: 'Surya', Moon: 'Chandra', Mars: 'Mangala', Mercury: 'Budha', Jupiter: 'Guru', Venus: 'Shukra', Saturn: 'Shani', Rahu: 'Rahu', Ketu: 'Ketu' }
export const GRAHA_DEV: Record<Graha, string> = { Sun: 'सूर्य', Moon: 'चन्द्र', Mars: 'मङ्गल', Mercury: 'बुध', Jupiter: 'गुरु', Venus: 'शुक्र', Saturn: 'शनि', Rahu: 'राहु', Ketu: 'केतु' }
export const GRAHA_ABBR: Record<Graha, string> = { Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me', Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke' }

export const RASHI = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena']
export const RASHI_DEV = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन']
export const SIGN_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']
export const signName = (s: number) => `${RASHI[s]} (${SIGN_EN[s]})`
export const SIGN_LORD: Graha[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
]
/** Vimshottari order of nakshatra lords, repeating from Ashwini. */
export const DASHA_ORDER: Graha[] = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']
export const DASHA_YEARS: Record<Graha, number> = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 }
export const nakLord = (n: number): Graha => DASHA_ORDER[n % 9]
const NAK_SPAN = 40 / 3

// ---------- Ayanamsa and positions ----------

const T0 = (2435553.5 - 2451545.0) / 36525
const AYAN_T0_MEAN = 23.250182778 - 0.004658035
/** IAU 2006 general precession in longitude, arcseconds. */
const pA = (T: number) => 5028.796195 * T + 1.1054348 * T * T + 0.00007964 * T ** 3 - 0.000023857 * T ** 4

/** Lahiri ayanamsa in degrees: mean (without nutation) and true (with nutation in longitude). */
export function ayanamsa(ms: number): { mean: number; true: number; dpsi: number; trueObliquity: number } {
  const t = A.MakeTime(new Date(ms))
  const T = t.tt / 36525
  const mean = AYAN_T0_MEAN + (pA(T) - pA(T0)) / 3600
  const tilt = A.e_tilt(t)
  return { mean, true: mean + tilt.dpsi / 3600, dpsi: tilt.dpsi / 3600, trueObliquity: tilt.tobl }
}

/** Sidereal (Lahiri) longitude of a graha. Rahu and Ketu are the mean lunar nodes. */
export function siderealLon(g: Graha, ms: number): number {
  const ay = ayanamsa(ms)
  if (g === 'Rahu' || g === 'Ketu') {
    const r = norm(meanNode(new Date(ms)) - ay.mean)
    return g === 'Rahu' ? r : norm(r + 180)
  }
  return norm(pointLon(g, new Date(ms)) - ay.true)
}

/** Sidereal Sun and Moon together (for the panchang). */
export function sunMoon(ms: number): { sun: number; moon: number } {
  const ay = ayanamsa(ms).true
  const d = new Date(ms)
  return { sun: norm(pointLon('Sun', d) - ay), moon: norm(pointLon('Moon', d) - ay) }
}

function speedOf(g: Graha, ms: number): number {
  const h = 43_200_000
  let s = siderealLon(g, ms + h) - siderealLon(g, ms - h)
  if (s > 180) s -= 360
  if (s < -180) s += 360
  return s
}

/** Sidereal ascendant (lagna), using apparent sidereal time and the true obliquity. */
export function siderealAscendant(ms: number, latitude: number, longitude: number): number {
  const ay = ayanamsa(ms)
  const eps = (ay.trueObliquity * Math.PI) / 180
  const r = (norm(A.SiderealTime(new Date(ms)) * 15 + longitude) * Math.PI) / 180
  const phi = (latitude * Math.PI) / 180
  const asc = (Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) * 180) / Math.PI
  return norm(asc - ay.true)
}

// ---------- Divisional charts ----------

/** Navamsa (D9) sign: each sign split into nine parts of 3°20′, counted on from Aries through the zodiac. */
export const navamsaSign = (lon: number) => Math.floor((norm(lon) * 9) / 30) % 12
/** Dasamsa (D10) sign: ten parts of 3°; odd signs count from the sign itself, even signs from the ninth from it. */
export function dasamsaSign(lon: number): number {
  const l = norm(lon)
  const s = Math.floor(l / 30)
  const part = Math.floor((l - s * 30) / 3)
  return (s + (s % 2 === 0 ? 0 : 8) + part) % 12
}

export function nakshatraOf(lon: number): { index: number; pada: number; lord: Graha; fraction: number } {
  const l = norm(lon)
  const index = Math.floor(l / NAK_SPAN) % 27
  const within = l - index * NAK_SPAN
  return { index, pada: Math.floor(within / (NAK_SPAN / 4)) + 1, lord: nakLord(index), fraction: within / NAK_SPAN }
}

// ---------- Dignity and relationships ----------

export const EXALT: Partial<Record<Graha, { sign: number; deg: number }>> = {
  Sun: { sign: 0, deg: 10 }, Moon: { sign: 1, deg: 3 }, Mars: { sign: 9, deg: 28 }, Mercury: { sign: 5, deg: 15 },
  Jupiter: { sign: 3, deg: 5 }, Venus: { sign: 11, deg: 27 }, Saturn: { sign: 6, deg: 20 },
  // The nodes: the most common modern view (Taurus and Scorpio); schools differ.
  Rahu: { sign: 1, deg: 20 }, Ketu: { sign: 7, deg: 20 },
}
export const debilSign = (g: Graha) => (EXALT[g] ? (EXALT[g]!.sign + 6) % 12 : -1)
/** Moolatrikona sign and degree range. */
const MOOLA: Partial<Record<Graha, [number, number, number]>> = {
  Sun: [4, 0, 20], Moon: [1, 3, 30], Mars: [0, 0, 12], Mercury: [5, 15, 20], Jupiter: [8, 0, 10], Venus: [6, 0, 15], Saturn: [10, 0, 20],
}
export const ownSigns = (g: Graha): number[] => SIGN_LORD.map((l, i) => (l === g ? i : -1)).filter((i) => i >= 0)

type Rel = 1 | 0 | -1
/** Natural (naisargika) relationships, Brihat Parashara Hora Shastra ch. 3. */
const NATURAL: Record<string, { friends: Graha[]; enemies: Graha[] }> = {
  Sun: { friends: ['Moon', 'Mars', 'Jupiter'], enemies: ['Venus', 'Saturn'] },
  Moon: { friends: ['Sun', 'Mercury'], enemies: [] },
  Mars: { friends: ['Sun', 'Moon', 'Jupiter'], enemies: ['Mercury'] },
  Mercury: { friends: ['Sun', 'Venus'], enemies: ['Moon'] },
  Jupiter: { friends: ['Sun', 'Moon', 'Mars'], enemies: ['Mercury', 'Venus'] },
  Venus: { friends: ['Mercury', 'Saturn'], enemies: ['Sun', 'Moon'] },
  Saturn: { friends: ['Mercury', 'Venus'], enemies: ['Sun', 'Moon', 'Mars'] },
}
export function naturalRel(a: Graha, b: Graha): Rel {
  const n = NATURAL[a]
  if (!n || a === b) return 0
  return n.friends.includes(b) ? 1 : n.enemies.includes(b) ? -1 : 0
}
export type Compound = 'great friend' | 'friend' | 'neutral' | 'enemy' | 'great enemy'
/** Compound (panchadha) relationship: natural plus temporary (2nd, 3rd, 4th, 10th, 11th, 12th from each other = temporary friends). */
export function compoundRel(a: Graha, b: Graha, signOf: (g: Graha) => number): Compound {
  const h = ((signOf(b) - signOf(a) + 12) % 12) + 1
  const temp = [2, 3, 4, 10, 11, 12].includes(h) ? 1 : -1
  const sum = naturalRel(a, b) + temp
  return sum === 2 ? 'great friend' : sum === 1 ? 'friend' : sum === 0 ? 'neutral' : sum === -1 ? 'enemy' : 'great enemy'
}

export type Dignity = 'exalted' | 'moolatrikona' | 'own sign' | 'debilitated' | Compound

export function dignityOf(g: Graha, lon: number, signOf: (g: Graha) => number): Dignity {
  const s = Math.floor(norm(lon) / 30)
  const deg = norm(lon) - s * 30
  const ex = EXALT[g]
  const mt = MOOLA[g]
  if (g === 'Rahu' || g === 'Ketu') {
    if (ex && ex.sign === s) return 'exalted'
    if (debilSign(g) === s) return 'debilitated'
    return 'neutral'
  }
  if (g === 'Moon' && s === 1) return deg < 3 ? 'exalted' : 'moolatrikona'
  if (g === 'Mercury' && s === 5) return deg < 15 ? 'exalted' : deg < 20 ? 'moolatrikona' : 'own sign'
  if (ex && ex.sign === s) return 'exalted'
  if (debilSign(g) === s) return 'debilitated'
  if (mt && mt[0] === s && deg >= mt[1] && deg < mt[2]) return 'moolatrikona'
  if (SIGN_LORD[s] === g) return 'own sign'
  return compoundRel(g, SIGN_LORD[s], signOf)
}
export const isStrongDignity = (d: Dignity) => d === 'exalted' || d === 'moolatrikona' || d === 'own sign'

/** Combustion orbs (degrees from the Sun), Surya Siddhanta values used by most software. */
const COMBUST: Partial<Record<Graha, [number, number]>> = { Moon: [12, 12], Mars: [17, 17], Mercury: [14, 12], Jupiter: [11, 11], Venus: [10, 8], Saturn: [15, 15] }

/** Graha drishti: which houses (counted from the planet, the planet's own house = 1) it aspects. */
export const ASPECT_HOUSES: Record<Graha, number[]> = {
  Sun: [7], Moon: [7], Mercury: [7], Venus: [7], Mars: [4, 7, 8], Jupiter: [5, 7, 9], Saturn: [3, 7, 10], Rahu: [5, 7, 9], Ketu: [5, 7, 9],
}
export const aspects = (g: Graha, from: number, to: number) => ASPECT_HOUSES[g].includes(((to - from + 12) % 12) + 1)

// ---------- Chart ----------

export interface GrahaPos {
  key: Graha
  lon: number
  sign: number
  deg: number
  speed: number
  retro: boolean
  combust: boolean
  sunDistance: number
  nak: number
  pada: number
  nakLord: Graha
  house: number
  dignity: Dignity
  d9: number
  d10: number
  vargottama: boolean
}

export interface HouseRow {
  house: number
  sign: number
  lord: Graha
  lordHouse: number
  occupants: Graha[]
}

export interface Period {
  lord: Graha
  start: number
  end: number
}
export interface Maha extends Period {
  antars: Period[]
}

export interface Panchang {
  tithi: number // 1 to 30
  paksha: 'Shukla' | 'Krishna'
  tithiName: string
  tithiFraction: number
  vara: number // 0 Sunday
  sunrise: number | null
  nakshatra: number
  yoga: number
  karana: number // 0 to 59
}

export interface VedicChart {
  utcMillis: number
  timeKnown: boolean
  /** False when the lagna could not be worked out (no time or no latitude): the Moon's sign is used as the first house. */
  lagnaKnown: boolean
  place: { latitude: number; longitude: number; timeZone: string } | null
  ayanamsa: number
  lagna: { lon: number; sign: number; deg: number; nak: number; pada: number; nakLord: Graha; d9: number; d10: number }
  grahas: GrahaPos[]
  houses: HouseRow[]
  panchang: Panchang
  dasha: { balance: { lord: Graha; years: number }; mahas: Maha[] }
}

export const g = (c: VedicChart, k: Graha) => c.grahas.find((x) => x.key === k)!
export const houseFrom = (fromSign: number, sign: number) => ((sign - fromSign + 12) % 12) + 1
export const lordOfHouse = (c: VedicChart, h: number) => SIGN_LORD[(c.lagna.sign + h - 1) % 12]
export const housesRuled = (c: VedicChart, p: Graha) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((h) => lordOfHouse(c, h) === p)

export const TITHI_NAMES = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi']
export const tithiName = (t: number) => (t === 15 ? 'Purnima' : t === 30 ? 'Amavasya' : TITHI_NAMES[(t - 1) % 15])
export const YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana',
  'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
]
/** Yogas the texts count as inauspicious for starting things. */
export const BAD_YOGAS = new Set([0, 5, 8, 9, 12, 14, 16, 18, 26])
const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Garaja', 'Vanija', 'Vishti']
export function karanaName(k: number): string {
  if (k === 0) return 'Kimstughna'
  if (k >= 57) return ['Shakuni', 'Chatushpada', 'Naga'][k - 57]
  return MOVABLE_KARANAS[(k - 1) % 7]
}
export const VARA = ['Ravivara', 'Somavara', 'Mangalavara', 'Budhavara', 'Guruvara', 'Shukravara', 'Shanivara']
export const VARA_LORD: Graha[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
export const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function panchangIndices(ms: number) {
  const { sun, moon } = sunMoon(ms)
  const diff = norm(moon - sun)
  return {
    sun,
    moon,
    tithi: Math.floor(diff / 12) + 1,
    tithiFraction: (diff % 12) / 12,
    karana: Math.floor(diff / 6),
    nakshatra: Math.floor(moon / NAK_SPAN) % 27,
    yoga: Math.floor(norm(sun + moon) / NAK_SPAN) % 27,
  }
}

/** Last sunrise at or before a moment, or null where the Sun does not rise (polar day or night). */
export function sunriseBefore(ms: number, latitude: number, longitude: number): number | null {
  const obs = new A.Observer(latitude, longitude, 0)
  for (const back of [1, 2]) {
    const r = A.SearchRiseSet(A.Body.Sun, obs, +1, new Date(ms - back * 86400000), 1)
    if (!r) return null
    if (r.date.getTime() <= ms) {
      const next = A.SearchRiseSet(A.Body.Sun, obs, +1, new Date(r.date.getTime() + 60000), 1)
      return next && next.date.getTime() <= ms ? next.date.getTime() : r.date.getTime()
    }
  }
  return null
}

/** Weekday (0 Sunday) of a moment on the local clock of a time zone offset. */
export const weekdayAt = (ms: number, offsetMinutes: number) => new Date(ms + offsetMinutes * 60000).getUTCDay()

export function birthPanchang(ms: number, place: VedicChart['place'], offsetMinutes: number): Panchang {
  const p = panchangIndices(ms)
  const sunrise = place ? sunriseBefore(ms, place.latitude, place.longitude) : null
  // The Hindu day (vara) runs from sunrise to sunrise.
  const vara = weekdayAt(sunrise ?? ms, offsetMinutes)
  return {
    tithi: p.tithi,
    paksha: p.tithi <= 15 ? 'Shukla' : 'Krishna',
    tithiName: tithiName(p.tithi),
    tithiFraction: p.tithiFraction,
    vara,
    sunrise,
    nakshatra: p.nakshatra,
    yoga: p.yoga,
    karana: p.karana,
  }
}

// ---------- Vimshottari dasha ----------

/** Length of a dasha year in days. Most software uses the 365.25-day Julian year; schools differ by a day or two over a lifetime. */
export const DASHA_YEAR_DAYS = 365.25
const YEAR_MS = DASHA_YEAR_DAYS * 86400000

export function subPeriods(p: Period): Period[] {
  const start = DASHA_ORDER.indexOf(p.lord)
  const span = p.end - p.start
  const out: Period[] = []
  let t = p.start
  for (let i = 0; i < 9; i++) {
    const lord = DASHA_ORDER[(start + i) % 9]
    const len = (span * DASHA_YEARS[lord]) / 120
    out.push({ lord, start: t, end: t + len })
    t += len
  }
  out[8].end = p.end
  return out
}

export function vimshottari(moonLon: number, birthMs: number, cycles = 10): VedicChart['dasha'] {
  const n = nakshatraOf(moonLon)
  const first = n.lord
  const total = DASHA_YEARS[first] * YEAR_MS
  let start = birthMs - n.fraction * total
  const mahas: Maha[] = []
  const i0 = DASHA_ORDER.indexOf(first)
  for (let i = 0; i < cycles; i++) {
    const lord = DASHA_ORDER[(i0 + i) % 9]
    const end = start + DASHA_YEARS[lord] * YEAR_MS
    const m: Period = { lord, start, end }
    mahas.push({ ...m, antars: subPeriods(m) })
    start = end
  }
  return { balance: { lord: first, years: (1 - n.fraction) * DASHA_YEARS[first] }, mahas }
}

export function currentDasha(c: VedicChart, at: number): { maha: Maha; antar: Period; pratyantar: Period } | null {
  const maha = c.dasha.mahas.find((m) => at >= m.start && at < m.end)
  if (!maha) return null
  const antar = maha.antars.find((a) => at >= a.start && at < a.end) ?? maha.antars[8]
  const pratyantar = subPeriods(antar).find((a) => at >= a.start && at < a.end) ?? antar
  return { maha, antar, pratyantar }
}

// ---------- Build the chart ----------

export interface VedicInput {
  utcMillis: number
  timeKnown: boolean
  latitude?: number
  longitude?: number
  timeZone: string
  /** Local clock offset (minutes east of UTC) at birth. */
  offsetMinutes: number
}

export function vedicChart(inp: VedicInput): VedicChart {
  const ms = inp.utcMillis
  const ay = ayanamsa(ms)
  const place = inp.latitude != null && inp.longitude != null ? { latitude: inp.latitude, longitude: inp.longitude, timeZone: inp.timeZone } : null
  const lons = Object.fromEntries(GRAHAS.map((k) => [k, siderealLon(k, ms)])) as Record<Graha, number>
  const signOf = (k: Graha) => Math.floor(lons[k] / 30)
  const lagnaKnown = inp.timeKnown && !!place && Math.abs(place.latitude) < 66
  // With no lagna the Moon stands in for it (Chandra lagna), in the rasi and the divisional charts.
  const lagLon = lagnaKnown ? siderealAscendant(ms, place!.latitude, place!.longitude) : lons.Moon
  const lagSign = Math.floor(lagLon / 30)
  const ln = nakshatraOf(lagLon)
  const sunLon = lons.Sun
  const grahas: GrahaPos[] = GRAHAS.map((key) => {
    const lon = lons[key]
    const sign = Math.floor(lon / 30)
    const nk = nakshatraOf(lon)
    const speed = key === 'Ketu' ? speedOf('Rahu', ms) : speedOf(key, ms)
    const retro = speed < 0
    const sunDistance = Math.abs(((lon - sunLon + 540) % 360) - 180)
    const orb = COMBUST[key]
    const combust = !!orb && sunDistance < (retro ? orb[1] : orb[0])
    const d9 = navamsaSign(lon)
    return {
      key, lon, sign, deg: lon - sign * 30, speed, retro, combust, sunDistance,
      nak: nk.index, pada: nk.pada, nakLord: nk.lord,
      house: houseFrom(lagSign, sign), dignity: dignityOf(key, lon, signOf),
      d9, d10: dasamsaSign(lon), vargottama: d9 === sign,
    }
  })
  const houses: HouseRow[] = Array.from({ length: 12 }, (_, i) => {
    const sign = (lagSign + i) % 12
    const lord = SIGN_LORD[sign]
    return { house: i + 1, sign, lord, lordHouse: houseFrom(lagSign, signOf(lord)), occupants: grahas.filter((x) => x.sign === sign).map((x) => x.key) }
  })
  return {
    utcMillis: ms,
    timeKnown: inp.timeKnown,
    lagnaKnown,
    place,
    ayanamsa: ay.true,
    lagna: { lon: lagLon, sign: lagSign, deg: lagLon - lagSign * 30, nak: ln.index, pada: ln.pada, nakLord: ln.lord, d9: navamsaSign(lagLon), d10: dasamsaSign(lagLon) },
    grahas,
    houses,
    panchang: birthPanchang(ms, place, inp.offsetMinutes),
    dasha: vimshottari(lons.Moon, ms),
  }
}

// ---------- Formatting ----------

export const fmtDms = (deg: number) => {
  const s = Math.round(deg * 3600)
  return `${Math.floor(s / 3600)}°${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}′${String(s % 60).padStart(2, '0')}″`
}
export const fmtDm = (deg: number) => {
  const m = Math.floor(deg * 60 + 1e-9)
  return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`
}
export const fmtPos = (lon: number) => `${fmtDm(norm(lon) % 30)} ${SIGN_EN[Math.floor(norm(lon) / 30)]}`
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** Date as "1 Aug 1944" in a time zone. */
export function fmtDate(ms: number, timeZone = 'UTC'): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]))
  return `${Number(p.day)} ${MONTHS[Number(p.month) - 1]} ${p.year}`
}
export function fmtTime(ms: number, timeZone = 'UTC'): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(ms))
}
export const ordinal = (n: number) => `${n}${n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th'}`
