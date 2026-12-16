// Vedic astrology's section of the calendar export (src/export/calendar): the Hindu panchang day by
// day, the dasha periods and Saturn's phases in the range, and the reading.
import { LUNAR_MONTHS, TARAS, panchangMonth, personalDay, type PanchangDay } from './panchang.ts'
import { vedicExtras, vedicFromChart, vedicReading, vedicText } from './reading.ts'
import { NAKSHATRAS, RASHI, SIGN_EN, VARA, YOGAS, karanaName, subPeriods, tithiName, type VedicChart } from './vedic.ts'
import { byMonths, cached, dateTimeIn, isoIn, offsetLabel, timeOn, type ExportCtx, type ExportPerson } from '../../export/calendar/context.ts'
import { dashList as list } from '../../core/text/index.ts'
import { WEEKDAY, type DayRef } from '../../export/calendar/range.ts'
import { isoOf } from '../../core/time/index.ts'
import type { ArtExport } from '../../export/calendar/arts/types.ts'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`

const vc = (p: ExportPerson): VedicChart => cached(p.chart, 'vedic', () => vedicFromChart(p.chart))
const range = (ctx: ExportCtx): [number, number] => {
  const tz = ctx.place.timeZone
  const a = Date.UTC(ctx.from.year, ctx.from.month - 1, ctx.from.day) - 14 * 3600_000
  const b = Date.UTC(ctx.to.year, ctx.to.month - 1, ctx.to.day + 1) + 14 * 3600_000
  // Trim to the local days of the range.
  let s = a
  while (isoIn(s, tz) < isoOf(ctx.from)) s += 3600_000
  let e = b
  while (isoIn(e - 1, tz) > isoOf(ctx.to)) e -= 3600_000
  return [s, e]
}

export const vedicExport: ArtExport = {
  id: 'vedic',
  title: 'Vedic astrology ज्योतिष with the Hindu panchang पञ्चाङ्ग',
  school: () => 'Parashari Jyotish: Lahiri ayanamsa, mean nodes, whole-sign houses, Vimshottari dasha with a 365.25-day year; panchang days run from sunrise to sunrise with the limbs read at sunrise; amanta lunar months (new moon to new moon); Ekadashi by the sunrise (Smarta) rule.',
  timing: (ctx) => `Panchang times are local time in ${ctx.place.name} (${ctx.place.timeZone}, ${offsetLabel(ctx.place.timeZone, Date.UTC(ctx.from.year, ctx.from.month - 1, ctx.from.day, 12))}); a time with a date in front falls after midnight.`,
  profile: (p, today) => {
    const c = vc(p)
    return vedicText(c, p.name, today, vedicExtras(c, today))
  },
  reading: (p, today) => {
    const c = vc(p)
    return vedicReading(c, { gender: p.chart.input.gender, today, extras: vedicExtras(c, today) })
  },
  periods: (ctx) => {
    const c = vc(ctx.person)
    const tz = ctx.place.timeZone
    const [s, e] = range(ctx)
    const out: string[] = []
    const span = (x: { start: number; end: number }) => `${dateTimeIn(x.start, tz)} to ${dateTimeIn(x.end, tz)}`
    for (const m of c.dasha.mahas) {
      if (m.end <= s || m.start >= e) continue
      out.push(`Mahadasha ${m.lord}: ${span(m)}`)
      for (const a of m.antars) {
        if (a.end <= s || a.start >= e) continue
        out.push(`  Antardasha ${m.lord}–${a.lord}: ${span(a)}`)
        for (const p of subPeriods(a)) if (p.end > s && p.start < e) out.push(`    Pratyantar ${m.lord}–${a.lord}–${p.lord}: ${span(p)}`)
      }
    }
    for (const ph of vedicExtras(c, ctx.today).phases) {
      if (ph.end <= s || ph.start >= e) continue
      out.push(`${ph.kind === 'sade-sati' ? 'Sade Sati (Saturn 12th, 1st and 2nd from the Moon)' : ph.kind === 'ashtama' ? 'Ashtama Shani (Saturn 8th from the Moon)' : 'Kantaka Shani (Saturn 4th from the Moon)'}: ${span(ph)}`)
    }
    return out
  },
  dayFields: 'date weekday (vara) | sunrise–sunset | tithi | nakshatra | yoga | karana | Moon sign | lunar month (amanta) | Rahu Kalam | Yamaganda | Gulika | Abhijit muhurta | special days | quality for new starts at sunrise | for you (Tara Bala; Chandra Bala)',
  days: (ctx) => {
    const c = vc(ctx.person)
    const place = ctx.place
    const tz = place.timeZone
    if (Math.abs(place.latitude) >= 64) return ctx.days.map((d) => `${wd(d)} | the panchang is not worked out above 64° latitude`)
    const all: Map<string, PanchangDay> = byMonths(ctx, (y, m) => panchangMonth(y, m, place), (x) => x.iso)
    const moon = c.grahas[1]
    return ctx.days.map((d) => {
      const x = all.get(d.iso)!
      const t = (ms: number) => timeOn(ms, tz, d.iso)
      const limb = (xs: { index: number; ends: number | null }[], name: (i: number) => string) => xs.map((l) => `${name(l.index)}${l.ends ? ` until ${t(l.ends)}` : ''}`).join(', then ')
      const pd = personalDay(moon.nak, moon.sign, x)
      return [
        `${wd(d)} ${VARA[x.weekday]}`,
        `${t(x.sunrise)}–${t(x.sunset)}`,
        limb(x.tithis, (i) => `${i <= 15 ? 'Shukla' : 'Krishna'} ${tithiName(i)}`),
        limb(x.nakshatras, (i) => NAKSHATRAS[i]),
        limb(x.yogas, (i) => YOGAS[i]),
        limb(x.karanas, karanaName),
        `${RASHI[x.moonSign]} (${SIGN_EN[x.moonSign]})${x.moonSignChange ? `, ${RASHI[x.moonSignChange.sign]} from ${t(x.moonSignChange.at)}` : ''}`,
        `${x.amanta.adhika ? 'Adhika ' : ''}${LUNAR_MONTHS[x.amanta.month]}`,
        `${t(x.rahuKalam[0])}–${t(x.rahuKalam[1])}`,
        `${t(x.yamaganda[0])}–${t(x.yamaganda[1])}`,
        `${t(x.gulika[0])}–${t(x.gulika[1])}`,
        `${t(x.abhijit[0])}–${t(x.abhijit[1])}`,
        list([...x.special, x.sankranti && `Sun enters ${RASHI[x.sankranti.sign]} ${t(x.sankranti.at)}`]),
        `${x.general}${x.cautions.length ? ` (${x.cautions.join(', ')})` : ''}`,
        `${TARAS[pd.tara].name} tara ${TARAS[pd.tara].en}; Moon ${pd.cb.house} from your Moon, ${pd.cb.label}`,
      ].join(' | ')
    })
  },
}
