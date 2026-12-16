// Calendar export for Thai astrology and Vedic astrology (the Hindu panchang).
import { DAY_PLANET_EN, DAY_PLANET_TH, S, lunarEn, thaiChart, type ThaiChart } from '../../../systems/thai/thai'
import { thaiReading, thaiText } from '../../../systems/thai/reading'
import { KALA_TEXT, TAKSA_TEXT } from '../../../systems/thai/texts'
import { taksaFeel, thaiMonth, thaiTime, yamAttakan, type ThaiDay } from '../../../systems/thai/thaiDays'
import { LUNAR_MONTHS, TARAS, panchangMonth, personalDay, type PanchangDay } from '../../../systems/vedic/panchang'
import { vedicExtras, vedicFromChart, vedicReading, vedicText } from '../../../systems/vedic/reading'
import { NAKSHATRAS, RASHI, SIGN_EN, VARA, YOGAS, karanaName, subPeriods, tithiName, type VedicChart } from '../../../systems/vedic/vedic'
import { byMonths, cached, dateTimeIn, isoIn, offsetLabel, timeOn, type ExportCtx, type ExportPerson } from '../context'
import { dashList as list } from '../../../core/text'
import { WEEKDAY, type DayRef } from '../range'
import { isoOf } from '../../../core/time'
import type { ArtExport } from './types'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`

// ---------- Thai astrology ----------

const DITHI_EN: Record<string, string> = { amrit: 'nectar', sitthi: 'success', mahasitthi: 'great success', chai: 'victory', racha: 'royal' }
const HOLY_EN: Record<string, string> = { makhaBucha: 'Makha Bucha', visakhaBucha: 'Visakha Bucha', asalhaBucha: 'Asalha Bucha', khaoPhansa: 'Start of Buddhist Lent', okPhansa: 'End of Buddhist Lent', loyKrathong: 'Loy Krathong' }
const th = (p: ExportPerson, today: Date): ThaiChart => cached(p.chart, `thai-${today.toISOString().slice(0, 10)}`, () => thaiChart(p.chart, today))
const planetName = (p: number) => `${DAY_PLANET_EN[p as 1]} ${DAY_PLANET_TH[p as 1]}`
const ymd = (d: { year: number; month: number; day: number }) => isoOf(d)

export const thaiExport: ArtExport = {
  id: 'thai',
  title: 'Thai astrology โหราศาสตร์ไทย with the Thai calendar ปฏิทินไทย',
  school: () => 'Thai traditional astronomy (สุริยยาตร์, sidereal) as the suriyayatra library codes it; day rules (กาลโยค, ดิถี, bans, อัคนิโรธ, เรียงหมอน) from the standard textbook of Luang Wisan Darunkorn; ทักษา from the birth weekday, Wednesday after 18:00 counting as Rahu; มหาทักษา in 360-day years.',
  timing: () => 'The Thai calendar always runs on Thai time (UTC+07:00), whatever place is chosen. Moon ฤกษ์ change times are Thai time; ยามอัฐกาล watches are 1½ hours from 06:00 (day) and 18:00 (night).',
  profile: (p, today) => thaiText(th(p, today), p.name),
  reading: (p, today) => thaiReading(th(p, today)),
  periods: (ctx) => {
    const c = th(ctx.person, ctx.today)
    const birth = ctx.person.chart.input.date
    const planet = c.weekday.planet
    const out: string[] = []
    const seen = new Set<string>()
    for (const on of [ctx.from, ctx.to]) {
      const m = S.mahaTaksa(planet, birth, on)
      const k = `${m.lord.planet}-${m.sub.planet}`
      if (seen.has(k)) continue
      seen.add(k)
      out.push(`มหาทักษา on ${isoOf(on)}: ruling ${planetName(m.lord.planet)} ${ymd(m.lord.start)} to ${ymd(m.lord.end)}, within it ${planetName(m.sub.planet)} ${ymd(m.sub.start)} to ${ymd(m.sub.end)}`)
    }
    const ages = new Set([S.runningAge(birth, ctx.from), S.runningAge(birth, ctx.to)])
    for (const age of ages) {
      const t = S.taksaTransitYear(planet, age)
      out.push(`ทักษาจร for running age ${age}: the count lands on ${t.landed === 9 ? 'the centre (ภูมิกลาง)' : planetName(t.landed)}; places this year: ${Object.entries(t.places).map(([k, v]) => `${k} ${DAY_PLANET_EN[v]}`).join(', ')}`)
    }
    const csSeen = new Set<number>()
    for (const d of ctx.days) {
      const r = S.thaiDayRules(d)
      if (csSeen.has(r.cs)) continue
      csSeen.add(r.cs)
      out.push(`กาลโยค for CS ${r.cs} (from ${d.iso} in this range): ${Object.entries(r.kalayok).map(([k, v]) => `${S.KALA_TH[k as keyof typeof r.kalayok]} ${KALA_TEXT[k as keyof typeof KALA_TEXT].en} = ${WEEKDAY[v as number]}`).join(', ')}`)
    }
    const fromIso = isoOf(ctx.from)
    const toIso = isoOf(ctx.to)
    for (let y = ctx.from.year; y <= ctx.to.year; y++) {
      try {
        for (const [k, d] of Object.entries(S.buddhistHolyDays(y + 543))) if (ymd(d) >= fromIso && ymd(d) <= toIso) out.push(`${HOLY_EN[k] ?? k} on ${ymd(d)}`)
      } catch {
        /* outside the library's years */
      }
    }
    return out
  },
  dayFields: 'date weekday | day planet | Thai lunar date | วันพระ | กาลโยค | lucky ดิถี | bans on auspicious ceremonies | bad ดิถี names | ดิถีอัคนิโรธ | Moon ฤกษ์ from (Thai time) | the weekday in your ทักษา | ยามอัฐกาล watches good for you',
  days: (ctx) => {
    const planet = th(ctx.person, ctx.today).weekday.planet
    const all: Map<string, ThaiDay> = byMonths(ctx, thaiMonth, (x) => x.iso)
    return ctx.days.map((d) => {
      const x = all.get(d.iso)
      if (!x) return `${wd(d)} | outside 1890–2235`
      const r = x.rules
      const mine = taksaFeel(planet, x.planet)
      const yams = yamAttakan(x.date)
        .filter((y) => taksaFeel(planet, y.planet).feel === 'good')
        .map((y) => `${y.from}–${y.to} ${DAY_PLANET_EN[y.planet]} (${taksaFeel(planet, y.planet).place})`)
      const nak = S.moonNakshatras(x.date).map((n) => `${thaiTime(n.from)} ${S.NAKSHATRA_TH[n.nakshatra - 1]} ${S.REUK_TH[n.reuk]}`)
      return [
        wd(d),
        planetName(x.planet),
        `${x.lunar.label} (${lunarEn(x.lunar)})`,
        x.lunar.holyDay ? 'วันพระ' : '-',
        list(r.kala.map((k) => `${S.KALA_TH[k]} ${KALA_TEXT[k].en}`)),
        list(r.good.map((g) => `${S.GOOD_DITHI[g].th} ${DITHI_EN[g]}`)),
        list(r.bans.map((b) => b.th)),
        list([...r.bad, r.riangmon && 'เรียงหมอน (wedding day, good)', r.mahasunMonth && 'มหาสูญ of the month']),
        r.akkhaniroth || '-',
        list(nak, '; '),
        `${mine.place} ${TAKSA_TEXT[mine.place].en} (${mine.feel})`,
        list(yams, '; '),
      ].join(' | ')
    })
  },
}

// ---------- Vedic astrology and the panchang ----------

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
