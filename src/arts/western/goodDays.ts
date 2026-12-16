// Western electional astrology (the classical rules of Lilly and Bonatti as modern electional
// astrologers use them): the Moon's sign and phase for the purpose, the Moon void of course,
// Mercury, Venus and Mars retrograde, eclipses, the Moon's and benefics' aspects to the natal
// Sun, Moon and Ascendant, and the planetary hour.
import { PLANET_HOUR_USE, VOC_USE } from '../../calendar/gooddays/hourUse.ts'
import { A, norm, placePoint, pointLon, SIGNS, type Body, type Sign } from '../../astro/ephemeris.ts'
import { fmtTime } from '../vedic/vedic.ts'
import { sunDay } from '../../calendar/gooddays/sun.ts'
import { zoneOffsetMinutes } from '../../chart/engine/time.ts'
import { Tally, type ArtDay, type DayCtx, type SlotRating, type TimeSlot } from '../../calendar/gooddays/types.ts'
import { forPurpose, ruleId } from '../../calendar/purposes.ts'
import { gdWords } from '../../calendar/gooddays/wordSet.ts'
import type { GoodDaysWords } from '../../calendar/gooddays/words.types.ts'
import { WAKING } from '../../core/time/index.ts'

/** Purposes that involve cutting, which the old Full Moon rule keeps away from. */
const SURGERY = new Set(['medical', 'surgery', 'dental', 'cosmetic'])

const H = 3_600_000
const DAY = 86_400_000
const MIN = 60_000

type Modality = 'cardinal' | 'fixed' | 'mutable'
const MOD: Modality[] = ['cardinal', 'fixed', 'mutable']
const modality = (s: number): Modality => MOD[s % 3]

interface Rule {
  /** Moon signs that suit the purpose. */
  signs: Sign[]
  /** Fixed signs for what should last, cardinal for quick results, mutable for what may change. */
  mod?: Modality
  /** true: start with a waxing Moon; false: a waning one; null: no rule. */
  waxing: boolean | null
  /** Planetary-hour rulers that suit the purpose, best first. */
  hours: Body[]
  mercury?: 1 | 2
  venus?: 1 | 2
  mars?: 1 | 2
  /** The Moon void of course matters (true for anything meant to bring a result). */
  voc?: boolean
}
const CONTEST: Rule = { signs: ['Aries', 'Leo', 'Scorpio', 'Capricorn'], mod: 'cardinal', waxing: true, hours: ['Mars', 'Sun', 'Jupiter'], mars: 2, mercury: 1, voc: true }
const R: Record<string, Rule> = {
  any: { signs: ['Taurus', 'Cancer', 'Leo', 'Libra', 'Sagittarius'], waxing: true, hours: ['Jupiter', 'Sun', 'Venus'], mercury: 1, voc: true },
  wedding: { signs: ['Taurus', 'Cancer', 'Libra', 'Pisces', 'Leo'], mod: 'fixed', waxing: true, hours: ['Venus', 'Jupiter', 'Moon'], venus: 2, mercury: 1, voc: true },
  engagement: { signs: ['Taurus', 'Cancer', 'Libra', 'Pisces'], waxing: true, hours: ['Venus', 'Jupiter'], venus: 2, mercury: 1, voc: true },
  business: { signs: ['Taurus', 'Leo', 'Sagittarius', 'Capricorn'], mod: 'fixed', waxing: true, hours: ['Jupiter', 'Sun', 'Mercury'], mercury: 2, voc: true },
  contract: { signs: ['Taurus', 'Gemini', 'Virgo', 'Libra'], mod: 'fixed', waxing: true, hours: ['Mercury', 'Jupiter'], mercury: 2, voc: true },
  money: { signs: ['Taurus', 'Cancer', 'Sagittarius', 'Pisces'], waxing: true, hours: ['Jupiter', 'Venus'], venus: 1, voc: true },
  move: { signs: ['Taurus', 'Cancer', 'Leo', 'Libra'], mod: 'fixed', waxing: true, hours: ['Moon', 'Venus', 'Jupiter'], mercury: 1, voc: true },
  property: { signs: ['Taurus', 'Cancer', 'Capricorn', 'Virgo'], mod: 'fixed', waxing: true, hours: ['Saturn', 'Jupiter', 'Venus'], mercury: 2, voc: true },
  renovation: { signs: ['Taurus', 'Leo', 'Capricorn', 'Virgo'], mod: 'fixed', waxing: true, hours: ['Saturn', 'Mars'], mars: 1, voc: true },
  travel: { signs: ['Gemini', 'Sagittarius', 'Aries', 'Libra'], mod: 'cardinal', waxing: null, hours: ['Mercury', 'Moon', 'Jupiter'], mercury: 2, voc: true },
  job: { signs: ['Leo', 'Capricorn', 'Taurus', 'Aries'], waxing: true, hours: ['Sun', 'Jupiter'], mercury: 1, voc: true },
  interview: { signs: ['Leo', 'Libra', 'Gemini', 'Taurus'], waxing: true, hours: ['Sun', 'Mercury', 'Jupiter'], mercury: 2, voc: true },
  launch: { signs: ['Aries', 'Leo', 'Gemini', 'Sagittarius'], mod: 'cardinal', waxing: true, hours: ['Sun', 'Mercury', 'Jupiter'], mercury: 2, voc: true },
  study: { signs: ['Gemini', 'Virgo', 'Sagittarius', 'Aquarius'], waxing: true, hours: ['Mercury', 'Jupiter'], mercury: 1, voc: true },
  medical: { signs: ['Virgo', 'Libra', 'Sagittarius', 'Taurus'], waxing: false, hours: ['Jupiter', 'Venus', 'Sun'], mars: 2, voc: true },
  bed: { signs: ['Taurus', 'Cancer', 'Libra'], mod: 'fixed', waxing: true, hours: ['Venus', 'Moon'], voc: true },
  haircut: { signs: ['Leo', 'Taurus', 'Virgo'], waxing: true, hours: ['Venus', 'Sun'], venus: 1 },
  prayer: { signs: ['Cancer', 'Pisces', 'Sagittarius'], waxing: null, hours: ['Jupiter', 'Moon', 'Sun'] },
  planting: { signs: ['Cancer', 'Scorpio', 'Pisces', 'Taurus', 'Capricorn'], waxing: true, hours: ['Venus', 'Moon', 'Saturn'], voc: true },
  pets: { signs: ['Virgo', 'Taurus', 'Cancer'], waxing: true, hours: ['Moon', 'Mercury'], voc: true },
  lawsuit: { signs: ['Libra', 'Sagittarius', 'Capricorn'], waxing: null, hours: ['Jupiter', 'Sun'], mars: 1, mercury: 1, voc: true },
  funeral: { signs: [], waxing: null, hours: ['Saturn', 'Jupiter'] },
  // Modern purposes. Games are fifth-house pleasures (Leo, the Sun and Venus); contests and challenges
  // are Mars matters; a first date is Venus's. Lottery and gacha keep the money rule (Jupiter, fortune).
  gaming: { signs: ['Leo', 'Sagittarius', 'Gemini', 'Libra'], waxing: null, hours: ['Sun', 'Venus', 'Mercury'], mercury: 1 },
  ranked: CONTEST,
  competition: CONTEST,
  challenge: { signs: ['Aries', 'Capricorn', 'Leo', 'Scorpio'], mod: 'cardinal', waxing: true, hours: ['Mars', 'Saturn', 'Sun'], mars: 1, mercury: 1, voc: true },
  firstdate: { signs: ['Taurus', 'Libra', 'Leo', 'Pisces'], waxing: true, hours: ['Venus', 'Moon', 'Jupiter'], venus: 2, mercury: 1, voc: true },
}

// ---------- Moon void of course ----------

/** Planets whose last major aspect with the Moon ends its course (modern practice, Sun to Pluto). */
const VOC_BODIES: Body[] = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']
const ANGLES = [0, 60, 90, 120, 180, 240, 270, 300]
const signAt = (t: number) => Math.floor(pointLon('Moon', new Date(t)) / 30)

function nextIngress(t: number): number {
  const s0 = signAt(t)
  let a = t
  let b = t + 2 * H
  while (signAt(b) === s0) {
    a = b
    b += 2 * H
  }
  while (b - a > MIN) {
    const m = (a + b) / 2
    if (signAt(m) === s0) a = m
    else b = m
  }
  return Math.round(b / MIN) * MIN
}

export interface Voc {
  from: number
  to: number
  /** The aspect that ended the Moon's course. */
  last?: { body: Body; angle: number; at: number }
}
const vocCache = new Map<number, Voc>()

/** The void-of-course period that ends when the Moon leaves the sign it is in at `entered`. */
function vocOfSign(entered: number, ingress: number): Voc {
  const hit = vocCache.get(ingress)
  if (hit) return hit
  const n = Math.ceil((ingress - entered) / H)
  const ts = Array.from({ length: n + 1 }, (_, k) => Math.min(entered + k * H, ingress))
  const moon = ts.map((t) => pointLon('Moon', new Date(t)))
  let last: Voc['last']
  for (const body of VOC_BODIES) {
    // Planets move slowly: sample every 6 hours and interpolate.
    const step = 6
    const coarse: number[] = []
    for (let k = 0; k <= n + step; k += step) coarse.push(pointLon(body, new Date(entered + k * H)))
    const pl = (k: number) => {
      const i = Math.floor(k / step)
      const f = (k - i * step) / step
      const a = coarse[i]
      const b = coarse[Math.min(i + 1, coarse.length - 1)]
      return a + (norm(b - a + 180) - 180) * f
    }
    for (let k = 0; k < n; k++) {
      const s1 = norm(moon[k] - pl(k))
      const s2 = norm(moon[k + 1] - pl(k + 1))
      for (const ang of ANGLES) {
        const g1 = norm(s1 - ang + 180) - 180
        const g2 = norm(s2 - ang + 180) - 180
        if (g1 < 0 && g2 >= 0 && g2 - g1 < 30) {
          const at = ts[k] + ((ts[k + 1] - ts[k]) * -g1) / (g2 - g1)
          if (!last || at > last.at) last = { body, angle: ang > 180 ? 360 - ang : ang, at }
        }
      }
    }
  }
  const v: Voc = { from: last ? last.at : entered, to: ingress, last }
  vocCache.set(ingress, v)
  return v
}

const ingressCache = new Map<number, number>()
/** Void-of-course periods overlapping [from, to). */
export function vocPeriods(from: number, to: number): Voc[] {
  const out: Voc[] = []
  // Start a little before, at the sign change before `from`.
  let start = from - 3 * DAY
  start = nextIngress(start)
  while (start < to) {
    const key = Math.round(start / MIN)
    let next = ingressCache.get(key)
    if (next === undefined) {
      next = nextIngress(start + MIN)
      ingressCache.set(key, next)
    }
    const v = vocOfSign(start, next)
    if (v.to > from && v.from < to) out.push(v)
    start = next
  }
  return out
}

// ---------- Eclipses ----------

const eclipseCache = new Map<number, { at: number; solar: boolean; kind: string }[]>()
function eclipses(year: number) {
  let e = eclipseCache.get(year)
  if (!e) {
    e = []
    const s = new Date(Date.UTC(year, 0, 1) - 10 * DAY)
    const end = Date.UTC(year + 1, 0, 1) + 10 * DAY
    for (let le = A.SearchLunarEclipse(s); le.peak.date.getTime() < end; le = A.NextLunarEclipse(le.peak)) e.push({ at: le.peak.date.getTime(), solar: false, kind: le.kind })
    for (let se = A.SearchGlobalSolarEclipse(s); se.peak.date.getTime() < end; se = A.NextGlobalSolarEclipse(se.peak)) e.push({ at: se.peak.date.getTime(), solar: true, kind: se.kind })
    eclipseCache.set(year, e)
  }
  return e
}

// ---------- The day ----------

const CHALDEAN: Body[] = ['Saturn', 'Jupiter', 'Mars', 'Sun', 'Venus', 'Mercury', 'Moon']
const DAY_RULER: Body[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']

export function isRetrograde(body: Body, ms: number): boolean {
  return placePoint(body, new Date(ms)).speed < 0
}

export function westernDay(ctx: DayCtx): ArtDay {
  const rule = forPurpose(R, ctx.purpose)
  const pid = ruleId(ctx.purpose)
  const w = gdWords(ctx.lang, ctx.plain).western
  const t = new Tally()
  const tz = ctx.place.timeZone
  const sun = sunDay(ctx.date, ctx.place)
  const noon = (sun.sunrise + sun.sunset) / 2
  const dayFrom = ctx.daytimeOnly ? Math.max(sun.midnight + WAKING.from * 60_000, sun.sunrise) : sun.sunrise
  const dayTo = ctx.daytimeOnly ? sun.midnight + WAKING.to * 60_000 : sun.sunset

  const moonLon = pointLon('Moon', new Date(noon))
  const ms = Math.floor(moonLon / 30)
  const moonSign = SIGNS[ms]
  const phase = A.MoonPhase(new Date(noon))

  // The Moon's sign.
  if (rule.signs.includes(moonSign)) t.good(rule.signs[0] === moonSign ? 3 : 2, w.moonSuits(moonSign))
  else if (rule.mod && modality(ms) === rule.mod) t.good(1, w.moonMod(moonSign, rule.mod))
  if (pid !== 'planting' && pid !== 'funeral') {
    if (moonSign === 'Taurus') t.good(1, w.exaltTaurus)
    if (moonSign === 'Cancer') t.good(0.5, w.homeCancer)
    if (moonSign === 'Scorpio') t.bad(1, w.fallScorpio)
    if (moonSign === 'Capricorn') t.bad(1, w.detrCapricorn)
  }

  // Phase.
  const waxing = phase < 180
  if (phase < 6 || phase > 354) {
    if (rule.waxing !== null && pid !== 'funeral') t.bad(2, w.newMoon)
  } else if (rule.waxing === true) {
    if (waxing) t.good(phase < 120 ? 2 : 1, w.waxing(Math.round((phase / 180) * 100)))
    else t.bad(1, w.waning)
  } else if (rule.waxing === false) {
    if (!waxing) t.good(1, w.waningTreat)
  }
  if (SURGERY.has(ctx.purpose.id) && Math.abs(phase - 180) < 15) t.bad(3, w.fullSurgery)

  // Void of course.
  const vocs = vocPeriods(sun.midnight, sun.midnight + DAY)
  const window = [dayFrom, dayTo]
  const vocMs = vocs.reduce((a, v) => a + Math.max(0, Math.min(v.to, window[1]) - Math.max(v.from, window[0])), 0)
  if (rule.voc) {
    for (const v of vocs) {
      const span = w.span(fmtTime(Math.max(v.from, sun.midnight), tz), v.to < sun.midnight + DAY ? fmtTime(v.to, tz) : null)
      const all = vocMs >= window[1] - window[0] - MIN
      if (all) t.bad(3, w.vocAll(span))
      else if (vocMs > 0) t.bad(1, w.vocPart(span))
    }
  }

  // Retrogrades.
  const retro = (b: Body) => isRetrograde(b, noon)
  const stationNear = (b: Body) => isRetrograde(b, noon - DAY) !== isRetrograde(b, noon + DAY)
  if (rule.mercury && retro('Mercury')) {
    if (rule.mercury === 2) t.bad(4, w.mercury2)
    else t.bad(1.5, w.mercury1)
  }
  if (rule.mercury && stationNear('Mercury')) t.bad(1, w.mercuryStation)
  if (rule.venus && retro('Venus')) {
    if (rule.venus === 2) t.bad(4, w.venus2)
    else t.bad(1.5, w.venus1)
  }
  if (rule.mars && retro('Mars')) t.bad(rule.mars === 2 ? 3 : 1.5, w.mars)

  // Eclipses: avoid new starts within three days.
  if (pid !== 'funeral' && pid !== 'prayer') {
    for (const e of eclipses(ctx.date.year)) {
      const dd = Math.abs(e.at - noon) / DAY
      if (dd <= 3.5) {
        const name = w.eclipse({ solar: e.solar, kind: e.kind, time: fmtTime(e.at, tz), at: e.at, tz })
        if (dd <= 1) t.bad(4, w.eclipseDay(name))
        else t.bad(2, w.eclipseNear(name))
        break
      }
    }
  }

  // Aspects to the natal chart at midday.
  const natal = ctx.person?.western
  if (natal) {
    const targets: { name: 'Sun' | 'Moon' | 'Ascendant'; lon: number }[] = [
      { name: 'Sun', lon: natal.planets.find((p) => p.key === 'Sun')!.lon },
      { name: 'Moon', lon: natal.planets.find((p) => p.key === 'Moon')!.lon },
    ]
    if (natal.asc) targets.push({ name: 'Ascendant', lon: natal.asc.lon })
    const movers: { body: Body; orb: number; kind: 'benefic' | 'malefic' | 'moon' }[] = [
      { body: 'Moon', orb: 5, kind: 'moon' },
      { body: 'Venus', orb: 2, kind: 'benefic' },
      { body: 'Jupiter', orb: 2, kind: 'benefic' },
      { body: 'Mars', orb: 2, kind: 'malefic' },
      { body: 'Saturn', orb: 2, kind: 'malefic' },
    ]
    for (const m of movers) {
      const lon = pointLon(m.body, new Date(noon))
      for (const n of targets) {
        const sep = norm(lon - n.lon)
        const d = Math.min(sep, 360 - sep)
        const asp = [0, 60, 90, 120, 180].find((a) => Math.abs(d - a) <= m.orb)
        if (asp === undefined) continue
        const soft = asp === 60 || asp === 120 || (asp === 0 && m.kind !== 'malefic')
        if (soft) t.good(m.kind === 'benefic' ? 1.5 : 1, w.aspect('help', m.body, asp, n.name))
        else if (m.kind === 'malefic') t.bad(1.5, w.aspect('pressure', m.body, asp, n.name))
        else if (asp !== 0) t.bad(0.5, w.aspect('friction', m.body, asp, n.name))
      }
    }
  }

  // Best planetary hour: a suitable ruler, out of the void-of-course Moon.
  let best: string | undefined
  let k = CHALDEAN.indexOf(DAY_RULER[ctx.weekday])
  const hours: { from: number; to: number; ruler: Body }[] = []
  for (const [a, b] of [
    [sun.sunrise, sun.sunset],
    [sun.sunset, sun.nextSunrise],
  ]) {
    const len = (b - a) / 12
    for (let i = 0; i < 12; i++, k++) hours.push({ from: a + i * len, to: a + (i + 1) * len, ruler: CHALDEAN[k % 7] })
  }
  for (const ruler of rule.hours) {
    const h = hours.find((x) => x.ruler === ruler && x.from >= window[0] - MIN && x.to <= window[1] + MIN && !vocs.some((v) => v.from < x.to && v.to > x.from))
    if (h) {
      best = w.best(fmtTime(h.from, tz), fmtTime(h.to, tz), ruler)
      break
    }
  }
  return t.done('western', [6, 3, -1.5], {
    best,
    slots: planetarySlots(ctx, rule, hours, vocs, w),
    slotsNote: w.slotsNote,
  })
}

// ---------- Planetary hours as time slots ----------

interface PlanetHour {
  from: number
  to: number
  ruler: Body
}

/**
 * The civil day (local midnight to midnight) as planetary hours. Before sunrise run the last night hours of
 * yesterday's planetary day (yesterday's sunset to today's sunrise); the hour that spans midnight at either end is cut in two.
 * A suitable ruler is good, Mars and Saturn (the malefics) are poor unless the purpose wants them, the rest are fair;
 * while the Moon is void of course a stretch is poor for anything meant to bring a result (fair at best otherwise).
 */
function planetarySlots(ctx: DayCtx, rule: Rule, today: PlanetHour[], dayVocs: Voc[], w: GoodDaysWords['western']): TimeSlot[] {
  const tz = ctx.place.timeZone
  const sun = sunDay(ctx.date, ctx.place)
  const prevT = new Date(Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day) - DAY)
  const prevDate = { year: prevT.getUTCFullYear(), month: prevT.getUTCMonth() + 1, day: prevT.getUTCDate() }
  const prev = sunDay(prevDate, ctx.place)
  const nextT = new Date(prevT.getTime() + 2 * DAY)
  const nextMidnight = sunDay({ year: nextT.getUTCFullYear(), month: nextT.getUTCMonth() + 1, day: nextT.getUTCDate() }, ctx.place).midnight
  const prevDay = (ctx.weekday + 6) % 7
  const vocs = nextMidnight === sun.midnight + DAY ? dayVocs : vocPeriods(sun.midnight, nextMidnight)

  // Yesterday's night: its first hour follows the 12 day hours of yesterday's ruler.
  type Labeled = PlanetHour & { kind: 'prevNight' | 'day' | 'night'; n: number }
  const all: Labeled[] = []
  const len = (sun.sunrise - prev.sunset) / 12
  let k = CHALDEAN.indexOf(DAY_RULER[prevDay]) + 12
  for (let i = 0; i < 12; i++, k++) all.push({ from: prev.sunset + i * len, to: prev.sunset + (i + 1) * len, ruler: CHALDEAN[k % 7], kind: 'prevNight', n: i + 1 })
  today.forEach((h, i) => all.push({ ...h, kind: i < 12 ? 'day' : 'night', n: i < 12 ? i + 1 : i - 11 }))

  // Wall-clock minutes after local midnight (handles a change of clocks during the day).
  const base = Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day)
  const fixed = zoneOffsetMinutes(tz, sun.midnight) === zoneOffsetMinutes(tz, nextMidnight - MIN)
  const toMin = (ms: number) => (ms <= sun.midnight ? 0 : ms >= nextMidnight ? 1440 : Math.floor(fixed ? (ms - sun.midnight) / MIN : (ms + zoneOffsetMinutes(tz, ms) * MIN - base) / MIN))

  const rate = (ruler: Body): [SlotRating, string] => {
    if (rule.hours.includes(ruler)) return ['good', w.hourSuits(ruler)]
    if (ruler === 'Mars' || ruler === 'Saturn') return ['poor', w.hourMalefic(ruler)]
    return ['fair', w.hourPlain(ruler)]
  }
  const out: TimeSlot[] = []
  for (const h of all) {
    const a = Math.max(h.from, sun.midnight)
    const b = Math.min(h.to, nextMidnight)
    if (b <= a) continue
    const label = w.hourLabel({ ruler: h.ruler, kind: h.kind, n: h.n, weekday: prevDay, before: h.from < sun.midnight, past: h.to > nextMidnight })
    // Cut the hour where the Moon goes void of course or leaves it.
    const cuts = [a, b, ...vocs.flatMap((v) => [v.from, v.to]).filter((x) => x > a && x < b)].sort((x, y) => x - y)
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [c, d] = [cuts[i], cuts[i + 1]]
      let [rating, note] = rate(h.ruler)
      let use = PLANET_HOUR_USE[h.ruler]
      if (vocs.some((v) => v.from < d && v.to > c)) {
        if (rule.voc) {
          ;[rating, note] = ['poor', w.voc]
          use = VOC_USE
        }
        else if (rating === 'good') [rating, note] = ['fair', w.plusVoc(note)]
      }
      const from = toMin(c)
      const to = toMin(d)
      const last = out[out.length - 1]
      if (last && last.label === label && last.rating === rating && last.note === note) last.to = to
      else if (to > from) out.push({ from, to, rating, label, note, use })
    }
  }
  // Close any rounding seams (or a clock change) so the slots run 0 to 1440 without gaps or overlaps.
  const clean: TimeSlot[] = []
  for (const x of out) {
    const from = clean.length ? clean[clean.length - 1].to : 0
    if (x.to > from) clean.push({ ...x, from })
  }
  if (clean.length) clean[clean.length - 1].to = 1440
  return clean
}
