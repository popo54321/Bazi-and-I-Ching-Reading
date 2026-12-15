// Daily panchang (the Hindu almanac) for a place: sunrise-based days, the five
// limbs with their ending times, Rahu Kalam and the other day periods, lunar
// months, special days, and the personal Tara Bala and Chandra Bala.
import { localToUtc } from '../../chart/engine/time'
import { A } from '../../astro/ephemeris'
import { BAD_YOGAS, nakshatraOf, panchangIndices, sunMoon, type Graha } from './vedic'

export interface Place {
  name: string
  latitude: number
  longitude: number
  timeZone: string
}
export const BANGKOK: Place = { name: 'Bangkok', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }

export interface Limb {
  index: number
  /** When it ends, if before the next sunrise. */
  ends: number | null
}

export type Special = 'Ekadashi' | 'Purnima' | 'Amavasya' | 'Sankranti' | 'Pradosha'

export interface PanchangDay {
  iso: string
  date: { year: number; month: number; day: number }
  weekday: number
  sunrise: number
  sunset: number
  nextSunrise: number
  tithis: Limb[]
  nakshatras: Limb[]
  yogas: Limb[]
  karanas: Limb[]
  moonSign: number
  moonSignChange: { at: number; sign: number } | null
  sunSign: number
  sankranti: { at: number; sign: number } | null
  rahuKalam: [number, number]
  yamaganda: [number, number]
  gulika: [number, number]
  abhijit: [number, number]
  special: Special[]
  amanta: { month: number; adhika: boolean }
  /** General quality for new beginnings at sunrise. */
  general: 'good' | 'avoid' | 'neutral'
  cautions: string[]
}

export const LUNAR_MONTHS = ['Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada', 'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna']

const HOUR = 3600000
const DAY = 86400000
const RAHU = [8, 2, 7, 5, 6, 4, 3]
const YAMA = [5, 4, 3, 2, 1, 7, 6]
const GULIKA = [7, 6, 5, 4, 3, 2, 1]

/** Moments when a stepwise index changes between two times, refined to under a minute. */
function changes(f: (t: number) => number, from: number, to: number, step = HOUR): { at: number; value: number }[] {
  const out: { at: number; value: number }[] = []
  let a = from
  let va = f(from)
  while (a < to) {
    const b = Math.min(a + step, to)
    const vb = f(b)
    if (vb === va) {
      a = b
      continue
    }
    let lo = a
    let hi = b
    while (hi - lo > 30000) {
      const mid = (lo + hi) / 2
      if (f(mid) === va) lo = mid
      else hi = mid
    }
    va = f(hi)
    out.push({ at: hi, value: va })
    a = hi
  }
  return out
}

function limbs(f: (t: number) => number, sunrise: number, next: number): Limb[] {
  const ch = changes(f, sunrise, next)
  const out: Limb[] = [{ index: f(sunrise), ends: ch[0]?.at ?? null }]
  ch.forEach((c, i) => out.push({ index: c.value, ends: ch[i + 1]?.at ?? null }))
  // The last limb runs past the next sunrise.
  out[out.length - 1].ends = null
  return out
}

const segment = (rise: number, set: number, part: number): [number, number] => {
  const len = (set - rise) / 8
  return [rise + (part - 1) * len, rise + part * len]
}

function sunEvent(obs: A.Observer, dir: 1 | -1, from: number): number {
  const r = A.SearchRiseSet(A.Body.Sun, obs, dir, new Date(from), 1.5)
  return r ? r.date.getTime() : from + (dir === 1 ? 6 : 18) * HOUR
}

/** The new moon before a moment and the Amanta month it starts. */
export function amantaMonth(ms: number): { month: number; adhika: boolean; newMoon: number } {
  let nm = A.SearchMoonPhase(0, new Date(ms - 32 * DAY), 32)!.date.getTime()
  for (;;) {
    const n = A.SearchMoonPhase(0, new Date(nm + DAY), 32)!.date.getTime()
    if (n > ms) break
    nm = n
  }
  const next = A.SearchMoonPhase(0, new Date(nm + DAY), 32)!.date.getTime()
  const s0 = Math.floor(sunMoon(nm).sun / 30)
  const s1 = Math.floor(sunMoon(next).sun / 30)
  // The month takes the name of the sign the Sun is in at its starting new moon (Sun in Pisces starts Chaitra).
  return { month: (s0 + 1) % 12, adhika: s0 === s1, newMoon: nm }
}

const pad = (n: number) => String(n).padStart(2, '0')

export function panchangMonth(year: number, month: number, place: Place): PanchangDay[] {
  const obs = new A.Observer(place.latitude, place.longitude, 0)
  const nDays = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const midnight = (d: number) => localToUtc({ year, month, day: d, hour: 0, minute: 0 }, place.timeZone)
  const rises: number[] = []
  for (let d = 1; d <= nDays + 2; d++) rises.push(sunEvent(obs, 1, midnight(d)))
  const tithiAt = (t: number) => panchangIndices(t).tithi
  const tAtRise = rises.map(tithiAt)
  const days: PanchangDay[] = []
  let monthCache: { from: number; to: number; m: ReturnType<typeof amantaMonth> } | null = null
  for (let d = 1; d <= nDays; d++) {
    const sunrise = rises[d - 1]
    const next = rises[d]
    const sunset = sunEvent(obs, -1, sunrise)
    const wd = new Date(Date.UTC(year, month - 1, d)).getUTCDay()
    const p = panchangIndices(sunrise)
    const tithis = limbs((t) => panchangIndices(t).tithi, sunrise, next)
    const nakshatras = limbs((t) => nakshatraOf(sunMoon(t).moon).index, sunrise, next)
    const yogas = limbs((t) => panchangIndices(t).yoga, sunrise, next)
    const karanas = limbs((t) => panchangIndices(t).karana, sunrise, next)
    const moonCh = changes((t) => Math.floor(sunMoon(t).moon / 30), sunrise, next)
    const sunCh = changes((t) => Math.floor(sunMoon(t).sun / 30), sunrise, next, 6 * HOUR)

    // Special tithis belong to the day whose sunrise they hold, or, when skipped (kshaya), to the day they run in.
    const special: Special[] = []
    const ran = new Set(tithis.map((x) => x.index))
    const held = (k: number) => tAtRise[d - 1] === k && (d === 1 || tAtRise[d - 2] !== k)
    const skipped = (k: number) => ran.has(k) && tAtRise[d - 1] !== k && tAtRise[d] !== k
    const has = (k: number) => held(k) || skipped(k)
    if (has(11) || has(26)) special.push('Ekadashi')
    if (has(15)) special.push('Purnima')
    if (has(30)) special.push('Amavasya')
    // Pradosha: Trayodashi running at sunset.
    const atSet = tithiAt(sunset)
    if (atSet === 13 || atSet === 28) special.push('Pradosha')
    if (sunCh.length) special.push('Sankranti')

    if (!monthCache || sunrise < monthCache.from || sunrise >= monthCache.to) {
      const m = amantaMonth(sunrise)
      const to = A.SearchMoonPhase(0, new Date(m.newMoon + DAY), 32)!.date.getTime()
      monthCache = { from: m.newMoon, to, m }
    }

    const cautions: string[] = []
    const t = p.tithi
    if ([4, 9, 14, 19, 24, 29].includes(t)) cautions.push('Rikta (empty) tithi')
    if (t === 30) cautions.push('Amavasya, the new moon')
    if (BAD_YOGAS.has(p.yoga)) cautions.push('inauspicious yoga')
    if (karanas[0].index % 7 === 0 && karanas[0].index > 0 && karanas[0].index < 57) cautions.push('Vishti (Bhadra) karana')
    const good = [2, 3, 5, 7, 10, 11, 12, 13, 15, 17, 18, 20, 22, 25, 26, 27].includes(t) && !BAD_YOGAS.has(p.yoga) && !cautions.length

    days.push({
      iso: `${year}-${pad(month)}-${pad(d)}`,
      date: { year, month, day: d },
      weekday: wd,
      sunrise,
      sunset,
      nextSunrise: next,
      tithis,
      nakshatras,
      yogas,
      karanas,
      moonSign: Math.floor(p.moon / 30),
      moonSignChange: moonCh[0] ? { at: moonCh[0].at, sign: moonCh[0].value } : null,
      sunSign: Math.floor(p.sun / 30),
      sankranti: sunCh[0] ? { at: sunCh[0].at, sign: sunCh[0].value } : null,
      rahuKalam: segment(sunrise, sunset, RAHU[wd]),
      yamaganda: segment(sunrise, sunset, YAMA[wd]),
      gulika: segment(sunrise, sunset, GULIKA[wd]),
      abhijit: [(sunrise + sunset) / 2 - (sunset - sunrise) / 30, (sunrise + sunset) / 2 + (sunset - sunrise) / 30],
      special,
      amanta: { month: monthCache.m.month, adhika: monthCache.m.adhika },
      general: good ? 'good' : cautions.length >= 2 ? 'avoid' : 'neutral',
      cautions,
    })
  }
  return days
}

// ---------- Personal strength of a day ----------

export const TARAS = [
  { name: 'Janma', en: 'birth star', good: null, text: 'the star of your birth: sensitive, keep the day steady' },
  { name: 'Sampat', en: 'wealth', good: true, text: 'favours gains and good news' },
  { name: 'Vipat', en: 'danger', good: false, text: 'obstacles and losses; avoid new starts' },
  { name: 'Kshema', en: 'well-being', good: true, text: 'safe and comfortable' },
  { name: 'Pratyak', en: 'obstruction', good: false, text: 'opposition and delays' },
  { name: 'Sadhana', en: 'achievement', good: true, text: 'efforts succeed' },
  { name: 'Naidhana', en: 'destruction', good: false, text: 'the most difficult star; rest and avoid risks' },
  { name: 'Mitra', en: 'friend', good: true, text: 'friendly and helpful' },
  { name: 'Parama Mitra', en: 'best friend', good: true, text: 'very favourable' },
] as const

/** Tara Bala: the day's nakshatra counted from the birth nakshatra, in groups of nine. */
export function taraOf(birthNak: number, dayNak: number): number {
  return ((dayNak - birthNak + 27) % 27) % 9
}

/** Chandra Bala: the day's Moon sign counted from the natal Moon sign. */
export function chandraBala(natalMoonSign: number, daySign: number): { house: number; good: boolean | null; label: string } {
  const house = ((daySign - natalMoonSign + 12) % 12) + 1
  if ([1, 3, 6, 7, 10, 11].includes(house)) return { house, good: true, label: 'strong Moon' }
  if (house === 8) return { house, good: false, label: 'Chandrashtama (Moon in the 8th): the most sensitive days of the month' }
  if ([4, 12].includes(house)) return { house, good: false, label: 'weak Moon' }
  return { house, good: null, label: 'middling Moon' }
}

export function personalDay(birthNak: number, natalMoonSign: number, d: PanchangDay) {
  const tara = taraOf(birthNak, d.nakshatras[0].index)
  const cb = chandraBala(natalMoonSign, d.moonSign)
  const T = TARAS[tara]
  const feel = T.good === false || cb.house === 8 ? 'bad' : T.good && cb.good ? 'good' : 'neutral'
  return { tara, cb, feel: feel as 'good' | 'bad' | 'neutral' }
}

export const DAY_LORD_EN: Graha[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
