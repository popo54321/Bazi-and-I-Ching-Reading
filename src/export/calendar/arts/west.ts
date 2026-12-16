// Calendar export for Western astrology (numerology's is in arts/numerology/export.ts).
import { A, SIGNS, fmtDeg, placePoint, pointLon, type Body } from '../../../astro/ephemeris'
import { localToUtc } from '../../../chart/engine/time'
import { vocPeriods } from '../../../calendar/gooddays/western'
import { transits, westernChart, type WesternChart } from '../../../systems/western/western'
import { westernReading } from '../../../systems/western/reading'
import { westernText } from '../../../systems/western/text'
import { QUARTER, eventsBetween, retroPeriods, type WEvent } from '../../../systems/western/westernDays'
import type { HouseSystem } from '../../../astro/ephemeris'
import { cached, dateTimeIn, offsetLabel, timeOn, type ExportCtx, type ExportPerson } from '../context'
import { dashList as list } from '../../../core/text'
import { WEEKDAY, type DayRef } from '../range'
import { isoOf } from '../../../core/time'
import { KEYS, read } from '../../../core/store'
import type { ArtExport } from './types'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`

// ---------- Western astrology ----------

const HOUSES: Record<HouseSystem, string> = { placidus: 'Placidus', whole: 'whole-sign', equal: 'equal' }
const houseSystem = (): HouseSystem => {
  const v = read(KEYS.westernHouses)
  return v === 'whole' || v === 'equal' ? v : 'placidus'
}
const natalOf = (p: ExportPerson): WesternChart =>
  cached(p.chart, `western-${houseSystem()}`, () => westernChart(p.chart.utcMillis, { timeKnown: !!p.chart.input.time, latitude: p.chart.input.latitude, longitude: p.chart.input.longitude, houseSystem: houseSystem() }))
const PHASES = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent']
const phaseName = (angle: number) => PHASES[Math.floor((((angle + 22.5) % 360) + 360) % 360 / 45) % 8]
const lit = (angle: number) => Math.round(((1 - Math.cos((angle * Math.PI) / 180)) / 2) * 100)
const RETRO: Body[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']
const pointName = (k: string) => (k === 'Node' ? 'North Node' : k)

function eventText(e: WEvent): string {
  if (e.kind === 'ingress') return `${e.body} enters ${e.to}`
  if (e.kind === 'station') return `${e.body} turns ${e.direct ? 'direct' : 'retrograde'}`
  if (e.kind === 'phase') return QUARTER[e.quarter].name
  return `${e.solar ? 'solar' : 'lunar'} eclipse (${e.type})`
}

/** Local midnights of the range's days, and the one after the last. */
function midnights(ctx: ExportCtx): number[] {
  const tz = ctx.place.timeZone
  const out = ctx.days.map((d) => localToUtc({ year: d.year, month: d.month, day: d.day, hour: 0, minute: 0 }, tz))
  const last = ctx.days[ctx.days.length - 1]
  const next = new Date(Date.UTC(last.year, last.month - 1, last.day + 1))
  out.push(localToUtc({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate(), hour: 0, minute: 0 }, tz))
  return out
}

export const westernExport: ArtExport = {
  id: 'western',
  title: 'Western astrology',
  school: () =>
    `Tropical zodiac; ${HOUSES[houseSystem()]} houses; traditional and modern rulers; the Moon is void of course from its last Ptolemaic aspect (conjunction, sextile, square, trine or opposition) to any body from the Sun to Pluto until it leaves the sign; transits listed are Jupiter to Pluto and the North Node within 0.25° of your natal points.`,
  timing: (ctx) => `Times are local time in ${ctx.place.name} (${ctx.place.timeZone}, ${offsetLabel(ctx.place.timeZone, Date.UTC(ctx.from.year, ctx.from.month - 1, ctx.from.day, 12))}); the Moon's sign and phase are at local noon. Planetary hours are not listed: the first hour after sunrise belongs to the weekday's ruler.`,
  profile: (p) => westernText(natalOf(p), p.name),
  reading: (p) => westernReading(natalOf(p)),
  periods: (ctx) => {
    const tz = ctx.place.timeZone
    const ms = midnights(ctx)
    const s = ms[0]
    const e = ms[ms.length - 1]
    const out: string[] = []
    const seen = new Set<string>()
    for (let y = ctx.from.year; y <= ctx.to.year; y++) {
      for (const r of retroPeriods(y)) {
        const k = `${r.body}${r.from.getTime()}`
        if (seen.has(k) || r.to.getTime() <= s || r.from.getTime() >= e) continue
        seen.add(k)
        out.push(`${r.body} retrograde ${dateTimeIn(r.from.getTime(), tz)} to ${dateTimeIn(r.to.getTime(), tz)}`)
      }
    }
    const start = new Date(s + 12 * 3600_000)
    out.push(`Slow planets on ${isoOf(ctx.from)}: ${(['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Node'] as const).map((b) => `${pointName(b)} ${fmtDeg(placePoint(b, start))}${placePoint(b, start).speed < 0 && b !== 'Node' ? ' R' : ''}`).join(', ')}`)
    return out
  },
  dayFields: 'date weekday | Moon sign at noon | Moon phase at noon | events (local time) | Moon void of course | planets retrograde | slow-planet transits to your chart (orb)',
  days: (ctx) => {
    const tz = ctx.place.timeZone
    const ms = midnights(ctx)
    const events = eventsBetween(new Date(ms[0]), new Date(ms[ms.length - 1]))
    const voc = vocPeriods(ms[0], ms[ms.length - 1])
    const natal = natalOf(ctx.person)
    return ctx.days.map((d, i) => {
      const a = ms[i]
      const b = ms[i + 1]
      const noon = new Date((a + b) / 2)
      const sign = SIGNS[Math.floor(pointLon('Moon', noon) / 30)]
      const angle = A.MoonPhase(noon)
      const ev = events.filter((x) => x.at.getTime() >= a && x.at.getTime() < b)
      const v = voc.filter((x) => x.to > a && x.from < b).map((x) => `${timeOn(x.from, tz, d.iso)}–${timeOn(x.to, tz, d.iso)}`)
      const rx = RETRO.filter((p) => placePoint(p, noon).speed < 0)
      const tr = transits(natal, noon).map((t) => `${pointName(t.a)} ${t.name.toLowerCase()} your ${pointName(t.b)} (${t.orb}°)`)
      return [
        wd(d),
        sign,
        `${phaseName(angle)}, ${lit(angle)}% lit`,
        list(ev.map((x) => `${timeOn(x.at.getTime(), tz, d.iso)} ${eventText(x)}`), '; '),
        list(v),
        list(rx),
        list(tr, '; '),
      ].join(' | ')
    })
  },
}
