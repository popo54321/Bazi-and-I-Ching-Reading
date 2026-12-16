import { A, BODIES, SIGNS, placePoint, pointLon, sunTimes, type Body, type Point, type Sign } from '../../astro/ephemeris.ts'

const HOUR = 3600_000
const signIdx = (lon: number) => Math.floor((((lon % 360) + 360) % 360) / 30)

/** Finds the moment in [a, b] where f changes value, to within a minute. */
function bisect<T>(a: number, b: number, f: (t: number) => T): number {
  const fa = f(a)
  while (b - a > 60_000) {
    const m = (a + b) / 2
    if (f(m) === fa) a = m
    else b = m
  }
  return b
}

export type WEvent =
  | { kind: 'ingress'; at: Date; body: Point; to: Sign }
  | { kind: 'station'; at: Date; body: Body; direct: boolean }
  | { kind: 'phase'; at: Date; quarter: number }
  | { kind: 'eclipse'; at: Date; solar: boolean; type: string }

export const QUARTER = [
  { name: 'New Moon', glyph: '●', text: 'a time to begin: set intentions and start small' },
  { name: 'First Quarter', glyph: '◐', text: 'a time to act and push past the first obstacle' },
  { name: 'Full Moon', glyph: '○', text: 'a peak: things come to light, feelings run high, results show' },
  { name: 'Last Quarter', glyph: '◑', text: 'a time to clear out, finish and let go' },
]

const SLOW: Body[] = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']
const RETRO: Body[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']

/** Events between two moments (sign changes of every body including the Moon, stations, moon quarters, eclipses). */
export function eventsBetween(start: Date, end: Date, withMoon = true): WEvent[] {
  const out: WEvent[] = []
  const s = start.getTime()
  const e = end.getTime()
  const bodies: Body[] = withMoon ? [...SLOW, 'Moon'] : SLOW
  for (const b of bodies) {
    const step = b === 'Moon' ? 2 * HOUR : 12 * HOUR
    for (let t = s; t < e; t += step) {
      const t2 = Math.min(t + step, e)
      const a1 = signIdx(pointLon(b, new Date(t)))
      const a2 = signIdx(pointLon(b, new Date(t2)))
      if (a1 !== a2) {
        const at = bisect(t, t2, (x) => signIdx(pointLon(b, new Date(x))))
        out.push({ kind: 'ingress', at: new Date(at), body: b, to: SIGNS[a2] })
      }
    }
  }
  for (const b of RETRO) {
    const step = 24 * HOUR
    for (let t = s; t < e; t += step) {
      const t2 = Math.min(t + step, e)
      const r1 = placePoint(b, new Date(t)).speed < 0
      const r2 = placePoint(b, new Date(t2)).speed < 0
      if (r1 !== r2) {
        const at = bisect(t, t2, (x) => placePoint(b, new Date(x)).speed < 0)
        out.push({ kind: 'station', at: new Date(at), body: b, direct: !r2 })
      }
    }
  }
  let q = A.SearchMoonQuarter(new Date(s))
  while (q.time.date.getTime() < e) {
    out.push({ kind: 'phase', at: q.time.date, quarter: q.quarter })
    q = A.NextMoonQuarter(q)
  }
  let le = A.SearchLunarEclipse(new Date(s))
  while (le.peak.date.getTime() < e) {
    out.push({ kind: 'eclipse', at: le.peak.date, solar: false, type: le.kind })
    le = A.NextLunarEclipse(le.peak)
  }
  let se = A.SearchGlobalSolarEclipse(new Date(s))
  while (se.peak.date.getTime() < e) {
    out.push({ kind: 'eclipse', at: se.peak.date, solar: true, type: se.kind })
    se = A.NextGlobalSolarEclipse(se.peak)
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime())
}

export interface WDay {
  date: Date // local midnight
  iso: string
  moonSign: Sign
  phase: number // 0 to 360
  events: WEvent[]
}

export function westernMonth(year: number, month: number): WDay[] {
  const start = new Date(year, month - 1, 1)
  const end = new Date(year, month, 1)
  const ev = eventsBetween(start, end)
  const days: WDay[] = []
  for (let d = new Date(start); d < end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
    const noon = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)
    days.push({
      date: d,
      iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      moonSign: SIGNS[signIdx(pointLon('Moon', noon))],
      phase: A.MoonPhase(noon),
      events: ev.filter((x) => x.at >= d && x.at < next),
    })
  }
  return days
}

/** Retrograde periods that overlap a span, for the year summary. */
export function retroPeriods(year: number): { body: Body; from: Date; to: Date }[] {
  const s = new Date(year, 0, 1)
  const e = new Date(year + 1, 0, 1)
  const out: { body: Body; from: Date; to: Date }[] = []
  for (const b of ['Mercury', 'Venus', 'Mars'] as Body[]) {
    let t = s.getTime() - 120 * 86400_000
    let start: number | null = placePoint(b, new Date(t)).speed < 0 ? t : null
    for (; t < e.getTime() + 120 * 86400_000; t += 86400_000) {
      const r1 = placePoint(b, new Date(t)).speed < 0
      const r2 = placePoint(b, new Date(t + 86400_000)).speed < 0
      if (!r1 && r2) start = bisect(t, t + 86400_000, (x) => placePoint(b, new Date(x)).speed < 0)
      if (r1 && !r2 && start != null) {
        const end = bisect(t, t + 86400_000, (x) => placePoint(b, new Date(x)).speed < 0)
        if (end > s.getTime() && start < e.getTime()) out.push({ body: b, from: new Date(start), to: new Date(end) })
        start = null
      }
    }
  }
  return out.sort((a, b) => a.from.getTime() - b.from.getTime())
}

const CHALDEAN: Body[] = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon']
const DAY_RULER: Body[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']

export interface PlanetHour {
  index: number
  night: boolean
  from: Date
  to: Date
  ruler: Body
}

/** Planetary hours: the day from sunrise to sunset and the night to the next sunrise, each split into 12. */
export function planetaryHours(day: Date, latitude: number, longitude: number): PlanetHour[] | null {
  const midnight = new Date(day.getFullYear(), day.getMonth(), day.getDate())
  const t1 = sunTimes(midnight, latitude, longitude)
  if (!t1.rise) return null
  const t2 = sunTimes(t1.rise, latitude, longitude)
  const t3 = sunTimes(new Date(t1.rise.getTime() + 20 * HOUR), latitude, longitude)
  const rise = t1.rise
  const set = t2.set
  const nextRise = t3.rise
  if (!set || !nextRise) return null
  let k = CHALDEAN.indexOf(DAY_RULER[midnight.getDay()])
  const out: PlanetHour[] = []
  for (const [night, a, b] of [
    [false, rise, set],
    [true, set, nextRise],
  ] as const) {
    const len = (b.getTime() - a.getTime()) / 12
    for (let i = 0; i < 12; i++) {
      out.push({ index: i + 1, night, from: new Date(a.getTime() + i * len), to: new Date(a.getTime() + (i + 1) * len), ruler: CHALDEAN[k % 7] })
      k++
    }
  }
  return out
}

export const HOUR_USE: Record<string, string> = {
  Sun: 'meeting people in charge, asking for recognition',
  Moon: 'home, family, the public and anything to do with feelings',
  Mercury: 'writing, study, calls, contracts and short trips',
  Venus: 'love, art, beauty, shopping and making peace',
  Mars: 'hard work, sport, courage and cutting things off',
  Jupiter: 'money, law, teachers, growth and big requests',
  Saturn: 'property, planning, discipline and finishing old tasks',
}

export const ALL_BODIES = BODIES
