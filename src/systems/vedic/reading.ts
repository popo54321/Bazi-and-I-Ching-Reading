import type { ChartResult } from '../../chart/engine/chart'
import { zoneOffsetMinutes } from '../../chart/engine/time'
import { pick, type Lang } from '../../i18n/lang'
import type { Reading, ReadingSection } from '../../reading/types'
import {
  DASHA_YEAR_DAYS,
  GRAHAS,
  NAKSHATRAS,
  RASHI,
  SIGN_EN,
  SIGN_LORD,
  VARA,
  YOGAS,
  aspects,
  currentDasha,
  dasamsaSign,
  fmtDate,
  fmtDms,
  fmtPos,
  fmtTime,
  g,
  houseFrom,
  housesRuled,
  isStrongDignity,
  karanaName,
  lordOfHouse,
  ordinal,
  vedicChart,
  type Graha,
  type Period,
  type VedicChart,
} from './vedic'
import { findYogas, kaalSarp, kemadruma, kujaDosha, saturnNow, saturnPhases, type Dosha, type SaturnPhase } from './yogas'
import { vedicPlain } from './plainTexts'
import { EN, VEDIC_WORDS, type VedicWords } from './words'

export { houseName } from './words'

/** Build the Vedic chart from the shared birth chart. */
export function vedicFromChart(base: ChartResult): VedicChart {
  const { input } = base
  return vedicChart({
    utcMillis: base.utcMillis,
    timeKnown: !!input.time,
    latitude: input.latitude,
    longitude: input.longitude,
    timeZone: input.timeZone,
    offsetMinutes: zoneOffsetMinutes(input.timeZone, base.utcMillis),
  })
}

const nakName = (n: number) => NAKSHATRAS[n]

export function flags(c: VedicChart, p: Graha, w: VedicWords = EN): string[] {
  const x = g(c, p)
  const out: string[] = []
  if (x.retro && p !== 'Rahu' && p !== 'Ketu') out.push(w.flag.retro)
  if (x.combust) out.push(w.flag.combust)
  if (x.vargottama) out.push(w.flag.vargottama)
  return out
}

/** A simple strength label used to weigh planets in the reading. */
export function strength(c: VedicChart, p: Graha): 'strong' | 'weak' | 'mixed' {
  const x = g(c, p)
  let s = 0
  if (isStrongDignity(x.dignity)) s += 2
  if (x.dignity === 'great friend' || x.dignity === 'friend') s += 1
  if (x.dignity === 'debilitated') s -= 2
  if (x.dignity === 'enemy' || x.dignity === 'great enemy') s -= 1
  if (x.combust) s -= 1
  if (x.vargottama) s += 1
  if (c.lagnaKnown && [1, 4, 5, 7, 9, 10].includes(x.house)) s += 1
  if (c.lagnaKnown && [6, 8, 12].includes(x.house)) s -= 1
  return s >= 2 ? 'strong' : s <= -1 ? 'weak' : 'mixed'
}

function lordSentence(c: VedicChart, h: number, w: VedicWords): string {
  const lord = lordOfHouse(c, h)
  const x = g(c, lord)
  return w.lordSentence({ lord, house: x.house, dignity: x.dignity, flags: flags(c, lord, w) })
}

function aspectorsOf(c: VedicChart, sign: number): Graha[] {
  return GRAHAS.filter((p) => g(c, p).sign !== sign && aspects(p, g(c, p).sign, sign))
}

function periodMeaning(c: VedicChart, p: Graha, w: VedicWords): string {
  const x = g(c, p)
  return w.periodMeaning({ p, known: c.lagnaKnown, ruled: housesRuled(c, p), sign: x.sign, house: x.house })
}

const phaseLine = (p: SaturnPhase, tz: string, w: VedicWords = EN) => w.phaseLine(p, tz)

export interface VedicExtras {
  yogas: ReturnType<typeof findYogas>
  doshas: Dosha[]
  kuja: ReturnType<typeof kujaDosha>
  sarp: ReturnType<typeof kaalSarp>
  phases: SaturnPhase[]
  saturn: { house: number; sign: number }
  now: ReturnType<typeof currentDasha>
}

export function vedicExtras(c: VedicChart, today: Date = new Date(), lang: Lang = 'en'): VedicExtras {
  const moon = g(c, 'Moon')
  const at = today.getTime()
  const Y = 365.25 * 86400000
  const horizon = Math.max(c.utcMillis + 95 * Y, at + 32 * Y)
  return {
    ...extrasWords(c, lang),
    // Scan past the horizon so the last period is complete, then drop any that start after it.
    phases: saturnPhases(moon.sign, Math.min(c.utcMillis, at - 10 * Y), horizon + 12 * Y).filter((p) => p.start < horizon),
    saturn: saturnNow(moon.sign, at),
    now: currentDasha(c, at),
  }
}

/** The yogas and doshas, whose words depend on the language. */
function extrasWords(c: VedicChart, lang: Lang): Pick<VedicExtras, 'yogas' | 'kuja' | 'sarp' | 'doshas'> {
  const w = pick(VEDIC_WORDS, lang)
  const kuja = kujaDosha(c, w)
  const sarp = kaalSarp(c, w)
  return { yogas: findYogas(c, w), kuja, sarp, doshas: [kuja, sarp, kemadruma(c, w)] }
}

/** The same extras with the yogas and doshas worded in another language (the slow Saturn scan is kept). */
export function extrasIn(ex: VedicExtras, c: VedicChart, lang: Lang): VedicExtras {
  return lang === 'en' ? ex : { ...ex, ...extrasWords(c, lang) }
}

export function vedicReading(c: VedicChart, opts: { gender?: 'male' | 'female'; today?: Date; extras?: VedicExtras } = {}, lang: Lang = 'en'): Reading {
  const w = pick(VEDIC_WORDS, lang)
  const today = opts.today ?? new Date()
  const at = today.getTime()
  const tz = c.place?.timeZone ?? 'UTC'
  const ex = opts.extras ?? vedicExtras(c, today, lang)
  const sections: ReadingSection[] = []
  const L = c.lagna.sign
  const lagnaLord = SIGN_LORD[L]
  const moon = g(c, 'Moon')
  const sun = g(c, 'Sun')
  const now = ex.now
  const nowLords = now ? { maha: now.maha.lord, antar: now.antar.lord } : null
  const houseOrNull = (h: number) => (c.lagnaKnown ? h : null)

  // 1. Overview
  sections.push({
    id: 'overview',
    title: w.overview.title,
    native: w.overview.native,
    paragraphs: [
      w.overview.p1(fmtDms(c.ayanamsa)),
      c.lagnaKnown
        ? w.overview.lagna({ lagna: L, deg: c.lagna.deg, lagnaNak: c.lagna.nak, moonSign: moon.sign, moonNak: moon.nak, sunSign: sun.sign })
        : w.overview.noLagna({ timeKnown: c.timeKnown, moonSign: moon.sign, moonNak: moon.nak, sunSign: sun.sign }),
      w.overview.moonFirst(nowLords),
    ],
    tone: 'favourable',
  })

  // 2. Lagna
  const inFirst = c.houses[0].occupants
  const onLagna = aspectorsOf(c, L)
  const ll = g(c, lagnaLord)
  sections.push({
    id: 'lagna',
    title: w.lagna.title(c.lagnaKnown),
    native: w.lagna.native,
    paragraphs: [
      w.lagna.sign({ sign: L, lord: lagnaLord, known: c.lagnaKnown }),
      c.lagnaKnown ? w.lagna.star({ nak: c.lagna.nak, pada: c.lagna.pada, lord: c.lagna.nakLord }) : '',
      w.lagna.lord({ lord: lagnaLord, house: ll.house, dignity: ll.dignity, flags: flags(c, lagnaLord, w), strength: strength(c, lagnaLord) }),
      inFirst.length ? w.lagna.inFirst(inFirst) : w.lagna.emptyFirst,
      onLagna.length ? w.lagna.aspected(onLagna, onLagna.includes('Jupiter')) : '',
    ].filter(Boolean),
  })

  // 3. Moon
  sections.push({
    id: 'moon',
    title: w.moon.title,
    native: w.moon.native,
    paragraphs: [
      w.moon.sign({ sign: moon.sign, dignity: moon.dignity, house: houseOrNull(moon.house) }),
      w.moon.star({ nak: moon.nak, pada: moon.pada, lord: moon.nakLord }),
      w.moon.gana({ nak: moon.nak, d9: moon.d9 }),
      w.moon.paksha({ shukla: c.panchang.paksha === 'Shukla', distance: moon.sunDistance, strong: moon.sunDistance >= 72 }),
    ],
  })

  // 4. Sun
  sections.push({
    id: 'sun',
    title: w.sun.title,
    native: w.sun.native,
    paragraphs: [
      w.sun.sign({ sign: sun.sign, dignity: sun.dignity, house: houseOrNull(sun.house) }),
      w.sun.star({ nak: sun.nak, pada: sun.pada, house: houseOrNull(sun.house), sign: sun.sign, western: sun.deg + c.ayanamsa >= 30 ? (sun.sign + 1) % 12 : null }),
    ],
  })

  // 5. Planets
  sections.push({
    id: 'planets',
    title: w.planets.title,
    native: w.planets.native,
    paragraphs: [w.planets.intro],
    bullets: GRAHAS.map((p) => {
      const x = g(c, p)
      return w.planets.bullet({ p, lon: x.lon, nak: x.nak, pada: x.pada, house: houseOrNull(x.house), dignity: x.dignity, flags: flags(c, p, w), strength: strength(c, p) })
    }),
  })

  // 6. Houses
  sections.push({
    id: 'houses',
    title: w.houses.title,
    native: w.houses.native,
    paragraphs: [w.houses.intro(c.lagnaKnown)],
    bullets: c.houses.map((h) =>
      w.houses.bullet({
        house: h.house,
        sign: h.sign,
        lordSentence: lordSentence(c, h.house, w),
        occ: h.occupants.map((p) => ({ p, mark: g(c, p).dignity === 'debilitated' ? 'debilitated' : isStrongDignity(g(c, p).dignity) ? 'strong' : null })),
      }),
    ),
  })

  // 7. Work and money
  const tenthLord = lordOfHouse(c, 10)
  const d10Lagna = dasamsaSign(c.lagna.lon)
  const careerPlanets = [...new Set<Graha>([...c.houses[9].occupants, tenthLord, SIGN_LORD[d10Lagna]])]
  const moneyLords = [lordOfHouse(c, 2), lordOfHouse(c, 11)]
  const dhana = ex.yogas.filter((y) => y.kind === 'dhana')
  sections.push({
    id: 'work',
    title: w.work.title,
    native: w.work.native,
    paragraphs: [
      w.work.tenth({ sign: c.houses[9].sign, lordSentence: lordSentence(c, 10, w), occ: c.houses[9].occupants }),
      c.lagnaKnown ? w.work.d10({ sign: d10Lagna, careers: careerPlanets }) : w.work.noD10(tenthLord),
      w.work.money({ lords: [...new Set(moneyLords)], rows: moneyLords.map((p) => ({ p, house: g(c, p).house, dignity: g(c, p).dignity })) }),
      dhana.length ? w.work.dhana(dhana.length) : w.work.noDhana,
    ],
  })

  // 8. Relationships
  const seventhLord = lordOfHouse(c, 7)
  const ven = g(c, 'Venus')
  const jup = g(c, 'Jupiter')
  sections.push({
    id: 'love',
    title: w.love.title,
    native: w.love.native,
    paragraphs: [
      w.love.seventh({ sign: c.houses[6].sign, lordSentence: lordSentence(c, 7, w), occ: c.houses[6].occupants }),
      w.love.venus({ dignity: ven.dignity, sign: ven.sign, house: houseOrNull(ven.house), combust: ven.combust, jupiter: opts.gender === 'female' ? { dignity: jup.dignity, sign: jup.sign } : null }),
      c.lagnaKnown ? w.love.d9({ d9: c.lagna.d9, same: seventhLord === SIGN_LORD[(c.lagna.d9 + 6) % 12] }) : '',
      w.love.kuja(ex.kuja.status),
    ].filter(Boolean),
  })

  // 9. Wellbeing
  const in6 = c.houses[5].occupants
  const in8 = c.houses[7].occupants
  sections.push({
    id: 'health',
    title: w.health.title,
    native: w.health.native,
    paragraphs: [
      w.health.vitality({ lagnaLord: strength(c, lagnaLord), sun: strength(c, 'Sun'), moon: strength(c, 'Moon') }),
      w.health.body({ sign: L, known: c.lagnaKnown }),
      in6.length || in8.length ? w.health.strain(in6, in8) : w.health.noStrain,
      w.health.doctor,
    ],
  })

  // 10. Yogas
  const ys = ex.yogas
  sections.push({
    id: 'yogas',
    title: w.yogas.title,
    native: w.yogas.native,
    paragraphs: [ys.length ? w.yogas.intro : w.yogas.none, c.lagnaKnown ? '' : w.yogas.noLagna].filter(Boolean),
    bullets: ys.map((y) => w.yogas.bullet(y)),
    tone: ys.some((y) => y.strong) ? 'favourable' : undefined,
  })

  // 11. Doshas
  sections.push({
    id: 'doshas',
    title: w.doshas.title,
    native: w.doshas.native,
    paragraphs: [w.doshas.intro],
    bullets: ex.doshas.map((d) => w.doshas.bullet(d)),
  })

  // 12. Dasha
  if (now) {
    const { maha, antar, pratyantar } = now
    const nextAntars = maha.antars.filter((a) => a.start > at).slice(0, 4)
    const mi = c.dasha.mahas.indexOf(maha)
    const nextMaha = c.dasha.mahas[mi + 1]
    const h = houseFrom(g(c, maha.lord).sign, g(c, antar.lord).sign)
    const tense = maha.lord === antar.lord ? null : [6, 8, 12].includes(h) ? true : [1, 5, 9, 4, 7, 10, 11].includes(h) ? false : null
    sections.push({
      id: 'dasha',
      title: w.dasha.title(maha.lord, antar.lord),
      native: w.dasha.native,
      paragraphs: [
        w.dasha.intro({ nak: moon.nak, lord: c.dasha.balance.lord, years: c.dasha.balance.years }),
        w.dasha.maha({ lord: maha.lord, start: maha.start, end: maha.end, tz, meaning: periodMeaning(c, maha.lord, w), strength: strength(c, maha.lord) }),
        w.dasha.antar({ maha: maha.lord, antar: antar.lord, start: antar.start, end: antar.end, tz, meaning: periodMeaning(c, antar.lord, w), angle: tense === null ? null : h, tense }),
        w.dasha.praty(pratyantar.lord, pratyantar.end, tz),
        nextMaha ? w.dasha.next(nextMaha.lord, nextMaha.start, tz) : '',
      ].filter(Boolean),
      bullets: nextAntars.map((a) =>
        w.dasha.bullet({ maha: maha.lord, antar: a.lord, start: a.start, end: a.end, tz, known: c.lagnaKnown, ruled: housesRuled(c, a.lord), signLord: SIGN_LORD[g(c, a.lord).sign] }),
      ),
    })
  }

  // 13. Sade Sati
  const sat = ex.saturn
  const curr = ex.phases.find((p) => p.start <= at && p.end > at)
  const nextSS = ex.phases.find((p) => p.kind === 'sade-sati' && p.start > at)
  const lifeSS = ex.phases.filter((p) => p.kind === 'sade-sati' && p.end > c.utcMillis)
  const currPart = curr?.parts.find((x) => x.start <= at && x.end > at)
  sections.push({
    id: 'sadesati',
    title: w.sadesati.title(curr?.kind === 'sade-sati'),
    native: w.sadesati.native,
    tone: curr?.kind === 'sade-sati' ? 'challenging' : undefined,
    paragraphs: [
      w.sadesati.intro,
      w.sadesati.now({ sign: sat.sign, house: sat.house, curr: curr ?? null, part: currPart ? currPart.house : null, tz }),
      nextSS ? w.sadesati.next(nextSS.start, tz) : '',
      w.sadesati.help,
    ].filter(Boolean),
    bullets: lifeSS.map((p) => phaseLine(p, tz, w)),
  })

  // 14. Birth panchang
  const pc = c.panchang
  const tg = ((pc.tithi - 1) % 15) % 5
  sections.push({
    id: 'panchang',
    title: w.panchang.title,
    native: w.panchang.native,
    paragraphs: [w.panchang.intro],
    bullets: [
      w.panchang.tithi({ shukla: pc.paksha === 'Shukla', tithi: pc.tithi, group: tg }),
      w.panchang.vara({ vara: pc.vara, sunrise: pc.sunrise, tz }),
      w.panchang.nak({ nak: pc.nakshatra, lord: moon.nakLord }),
      w.panchang.yoga(pc.yoga),
      w.panchang.karana(karanaName(pc.karana)),
    ],
  })

  // 15. Remedies
  const picks: Graha[] = []
  const add = (p: Graha) => {
    if (!picks.includes(p) && picks.length < 4) picks.push(p)
  }
  if (now) {
    add(now.maha.lord)
    add(now.antar.lord)
  }
  add(lagnaLord)
  for (const p of GRAHAS) if (strength(c, p) === 'weak') add(p)
  sections.push({
    id: 'remedies',
    title: w.remedies.title,
    native: w.remedies.native,
    paragraphs: [w.remedies.intro, w.remedies.gems],
    bullets: picks.map((p) => w.remedies.bullet(p)),
  })

  const headline = w.headline({ lagna: L, known: c.lagnaKnown, moonSign: moon.sign, moonNak: moon.nak, now: nowLords, sadeSati: curr?.kind === 'sade-sati' })
  const plain = vedicPlain(c, ex, { gender: opts.gender, today, strength }, w)
  for (const s of sections) {
    const p = plain.sections[s.id]
    if (p) {
      s.plainTitle = p.title
      s.plain = p.plain
    }
  }
  return { system: 'vedic', headline, plainHeadline: plain.headline, sections }
}

export function dashaLine(m: Period, tz: string) {
  return `${m.lord} ${fmtDate(m.start, tz)} to ${fmtDate(m.end, tz)}`
}

export function vedicText(c: VedicChart, name?: string, today: Date = new Date(), extras?: VedicExtras): string {
  const tz = c.place?.timeZone ?? 'UTC'
  const ex = extras ?? vedicExtras(c, today)
  const lines = [`Vedic astrology (Jyotish, Parashari) chart${name ? ` for ${name}` : ''}`]
  lines.push(`Birth: ${fmtDate(c.utcMillis, tz)} ${fmtTime(c.utcMillis, tz)} (${tz})${c.place ? `, lat ${c.place.latitude.toFixed(2)}, long ${c.place.longitude.toFixed(2)}` : ''}`)
  lines.push(`Ayanamsa: Lahiri (Chitrapaksha) ${fmtDms(c.ayanamsa)}; whole-sign houses; mean nodes; dasha year ${DASHA_YEAR_DAYS} days`)
  lines.push(c.lagnaKnown ? `Lagna: ${fmtPos(c.lagna.lon)} (${RASHI[c.lagna.sign]}), ${nakName(c.lagna.nak)} pada ${c.lagna.pada}; D9 ${SIGN_EN[c.lagna.d9]}; D10 ${SIGN_EN[c.lagna.d10]}` : `Lagna unknown; Chandra lagna ${SIGN_EN[c.lagna.sign]} used`)
  for (const p of GRAHAS) {
    const x = g(c, p)
    const f = [x.retro && p !== 'Rahu' && p !== 'Ketu' ? 'R' : '', x.combust ? 'combust' : '', x.vargottama ? 'vargottama' : ''].filter(Boolean)
    lines.push(`${p}: ${fmtPos(x.lon)} (${RASHI[x.sign]}), house ${x.house}, ${nakName(x.nak)} pada ${x.pada} (lord ${x.nakLord}), ${x.dignity}${f.length ? `, ${f.join(', ')}` : ''}; D9 ${SIGN_EN[x.d9]}, D10 ${SIGN_EN[x.d10]}`)
  }
  lines.push(`Houses: ${c.houses.map((h) => `${h.house} ${SIGN_EN[h.sign]} (lord ${h.lord} in ${h.lordHouse})`).join('; ')}`)
  const pc = c.panchang
  lines.push(`Birth panchang: ${pc.paksha} ${pc.tithiName}, ${VARA[pc.vara]}, ${nakName(pc.nakshatra)}, yoga ${YOGAS[pc.yoga]}, karana ${karanaName(pc.karana)}`)
  lines.push(`Dasha balance at birth: ${c.dasha.balance.lord} ${c.dasha.balance.years.toFixed(2)} years`)
  lines.push(`Mahadashas: ${c.dasha.mahas.slice(0, 9).map((m) => dashaLine(m, tz)).join('; ')}`)
  if (ex.now) {
    lines.push(`Now: ${ex.now.maha.lord} mahadasha, ${ex.now.antar.lord} antardasha (${fmtDate(ex.now.antar.start, tz)} to ${fmtDate(ex.now.antar.end, tz)}), ${ex.now.pratyantar.lord} pratyantardasha`)
    lines.push(`Antardashas of ${ex.now.maha.lord}: ${ex.now.maha.antars.map((a) => dashaLine(a, tz)).join('; ')}`)
  }
  lines.push(`Yogas: ${ex.yogas.length ? ex.yogas.map((y) => `${y.name} (${y.formedBy})`).join('; ') : 'none of the major ones'}`)
  lines.push(`Doshas: ${ex.doshas.map((d) => `${d.name} ${d.status}`).join('; ')}`)
  lines.push(`Saturn now in ${SIGN_EN[ex.saturn.sign]}, ${ordinal(ex.saturn.house)} from the Moon. ${ex.phases.filter((p) => p.end > today.getTime()).slice(0, 3).map((p) => phaseLine(p, tz)).join('; ')}`)
  return lines.join('\n')
}

