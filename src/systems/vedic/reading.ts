import type { ChartResult } from '../../chart/engine/chart'
import { zoneOffsetMinutes } from '../../chart/engine/time'
import type { Reading, ReadingSection } from '../../reading/types'
import {
  DASHA_YEAR_DAYS,
  GRAHAS,
  GRAHA_SA,
  NAKSHATRAS,
  RASHI,
  SIGN_EN,
  SIGN_LORD,
  VARA,
  WEEKDAY_EN,
  YOGAS,
  aspects,
  currentDasha,
  dasamsaSign,
  fmtDate,
  fmtDm,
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
  signName,
  vedicChart,
  type Graha,
  type Period,
  type VedicChart,
} from './vedic'
import { findYogas, kaalSarp, kemadruma, kujaDosha, saturnNow, saturnPhases, type Dosha, type SaturnPhase } from './yogas'
import {
  DIGNITY_EN,
  GANA_TEXT,
  GRAHA_TEXT,
  HOUSE_TEXT,
  KARANA_GLOSS,
  NAK_TEXT,
  PARTNER_STYLE,
  PLACEMENT_TONE,
  SADE_SATI_TEXT,
  SIGN_TEXT,
  TITHI_GROUP,
  TITHI_GROUP_TEXT,
  VARA_TEXT,
  YOGA_GLOSS,
} from './texts'
import { vedicPlain } from './plainTexts'

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)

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

export const houseName = (h: number) => `${ordinal(h)} house (${HOUSE_TEXT[h - 1].sa}, ${HOUSE_TEXT[h - 1].en})`
const nakName = (n: number) => NAKSHATRAS[n]
const planetLine = (c: VedicChart, p: Graha) => {
  const x = g(c, p)
  return `${p}${GRAHA_SA[p] !== p ? ` (${GRAHA_SA[p]})` : ''} at ${fmtPos(x.lon)}, ${nakName(x.nak)} pada ${x.pada}`
}

export function flags(c: VedicChart, p: Graha): string[] {
  const x = g(c, p)
  const out: string[] = []
  if (x.retro && p !== 'Rahu' && p !== 'Ketu') out.push('retrograde (vakri)')
  if (x.combust) out.push('combust (asta, hidden by the Sun)')
  if (x.vargottama) out.push('vargottama (same sign in the navamsa, which strengthens it)')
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

function lordSentence(c: VedicChart, h: number): string {
  const lord = lordOfHouse(c, h)
  const x = g(c, lord)
  const f = flags(c, lord)
  return `Its lord ${lord} sits ${PLACEMENT_TONE[x.house - 1]}. ${lord} is ${DIGNITY_EN[x.dignity]}${f.length ? `, ${list(f)}` : ''}.`
}

function aspectorsOf(c: VedicChart, sign: number): Graha[] {
  return GRAHAS.filter((p) => g(c, p).sign !== sign && aspects(p, g(c, p).sign, sign))
}

const CAREER: Record<Graha, string> = {
  Sun: 'government, management, medicine and any role with authority',
  Moon: 'caring work, hospitality, food, nursing, public-facing roles and trade in liquids',
  Mars: 'engineering, the forces, police, surgery, sport, property and technical trades',
  Mercury: 'writing, media, IT, accounting, trade, teaching skills and consulting',
  Jupiter: 'teaching, law, finance, advising, religion and counselling',
  Venus: 'the arts, design, fashion, beauty, luxury goods, entertainment and hospitality',
  Saturn: 'administration, manufacturing, mining, labour, long-term projects and public service',
  Rahu: 'technology, foreign trade, aviation, research into new things and mass media',
  Ketu: 'research, programming, spirituality, alternative healing and precise technical work',
}

function periodMeaning(c: VedicChart, p: Graha): string {
  const x = g(c, p)
  const ruled = housesRuled(c, p)
  const rule = p === 'Rahu' || p === 'Ketu' ? `${p} owns no sign, so it acts like the lord of the sign it sits in (${SIGN_LORD[x.sign]})` : `${p} rules your ${list(ruled.map((h) => `${ordinal(h)} (${HOUSE_TEXT[h - 1].themes.split(',')[0]})`))}`
  return c.lagnaKnown ? `${rule} and sits in your ${ordinal(x.house)} house (${HOUSE_TEXT[x.house - 1].themes}), so these matters come forward.` : `${rule}.`
}

function phaseLine(p: SaturnPhase, tz: string): string {
  if (p.kind === 'sade-sati') return `Sade Sati from ${fmtDate(p.start, tz)} to ${fmtDate(p.end, tz)} (${p.parts.map((x) => `${x.house === 12 ? 'rising' : x.house === 1 ? 'peak' : 'setting'} from ${fmtDate(x.start, tz)}`).join(', ')})`
  return `${p.kind === 'ashtama' ? 'Ashtama Shani (Saturn 8th from the Moon)' : 'Kantaka Shani (Saturn 4th from the Moon)'} from ${fmtDate(p.start, tz)} to ${fmtDate(p.end, tz)}`
}

export interface VedicExtras {
  yogas: ReturnType<typeof findYogas>
  doshas: Dosha[]
  kuja: ReturnType<typeof kujaDosha>
  sarp: ReturnType<typeof kaalSarp>
  phases: SaturnPhase[]
  saturn: { house: number; sign: number }
  now: ReturnType<typeof currentDasha>
}

export function vedicExtras(c: VedicChart, today: Date = new Date()): VedicExtras {
  const moon = g(c, 'Moon')
  const at = today.getTime()
  const kuja = kujaDosha(c)
  const sarp = kaalSarp(c)
  const Y = 365.25 * 86400000
  const horizon = Math.max(c.utcMillis + 95 * Y, at + 32 * Y)
  return {
    yogas: findYogas(c),
    kuja,
    sarp,
    doshas: [kuja, sarp, kemadruma(c)],
    // Scan past the horizon so the last period is complete, then drop any that start after it.
    phases: saturnPhases(moon.sign, Math.min(c.utcMillis, at - 10 * Y), horizon + 12 * Y).filter((p) => p.start < horizon),
    saturn: saturnNow(moon.sign, at),
    now: currentDasha(c, at),
  }
}

export function vedicReading(c: VedicChart, opts: { gender?: 'male' | 'female'; today?: Date; extras?: VedicExtras } = {}): Reading {
  const today = opts.today ?? new Date()
  const at = today.getTime()
  const tz = c.place?.timeZone ?? 'UTC'
  const ex = opts.extras ?? vedicExtras(c, today)
  const sections: ReadingSection[] = []
  const L = c.lagna.sign
  const lagnaLord = SIGN_LORD[L]
  const moon = g(c, 'Moon')
  const sun = g(c, 'Sun')
  const nt = NAK_TEXT[moon.nak]
  const now = ex.now
  const lagnaWord = c.lagnaKnown ? 'lagna' : 'Chandra lagna'

  // 1. Overview
  sections.push({
    id: 'overview',
    title: 'Your chart at a glance',
    native: 'जन्म कुण्डली · Janma Kundali',
    paragraphs: [
      `Vedic astrology (Jyotish, "the science of light") measures the planets against the fixed stars, the sidereal zodiac. The gap between that and the Western zodiac, the ayanamsa, was ${fmtDms(c.ayanamsa)} at your birth by the Lahiri (Chitrapaksha) value that the Indian government's calendar and most Indian astrologers use. So most planets fall one sign earlier than in a Western chart.`,
      c.lagnaKnown
        ? `Your lagna (the rising sign, the first house) is ${signName(L)} at ${fmtDm(c.lagna.deg)}, in the nakshatra ${nakName(c.lagna.nak)}. Your Moon is in ${signName(moon.sign)}, in ${nakName(moon.nak)}, and your Sun in ${signName(sun.sign)}.`
        : `Without ${c.timeKnown ? 'a birth latitude' : 'a birth time'} the lagna cannot be found, so this reading uses the Moon's sign as the first house (Chandra lagna), an old and respected method. Your Moon is in ${signName(moon.sign)}, in ${nakName(moon.nak)}, and your Sun in ${signName(sun.sign)}.`,
      `Indian astrologers read the Moon first: its sign (your rashi) and its nakshatra (lunar mansion) describe your mind and set the clock of your life periods (dashas).${now ? ` You are now in the ${now.maha.lord} mahadasha (major period) and the ${now.antar.lord} antardasha (sub-period).` : ''}`,
    ],
    tone: 'favourable',
  })

  // 2. Lagna
  const inFirst = c.houses[0].occupants
  const onLagna = aspectorsOf(c, L)
  sections.push({
    id: 'lagna',
    title: c.lagnaKnown ? 'Lagna: your rising sign and its lord' : 'Chandra lagna: the Moon as your first house',
    native: 'लग्न · Lagna',
    paragraphs: [
      `${RASHI[L]} (${SIGN_EN[L]}) is a ${SIGN_TEXT[L].quality} ${SIGN_TEXT[L].element} sign ruled by ${lagnaLord}. As your ${lagnaWord} it makes you ${SIGN_TEXT[L].lagna}.`,
      c.lagnaKnown ? `The rising degree falls in ${nakName(c.lagna.nak)} (pada ${c.lagna.pada}), ruled by ${c.lagna.nakLord}, which adds its own note: ${NAK_TEXT[c.lagna.nak].text.split('.')[0]}.` : '',
      `Your lagna lord (lagnesha), ${lagnaLord}, is the planet that steers your life. It sits ${PLACEMENT_TONE[g(c, lagnaLord).house - 1]}, and is ${DIGNITY_EN[g(c, lagnaLord).dignity]}${flags(c, lagnaLord).length ? `, ${list(flags(c, lagnaLord))}` : ''}. ${strength(c, lagnaLord) === 'strong' ? 'A strong lagna lord is one of the best signs in a chart: health, confidence and the ability to recover.' : strength(c, lagnaLord) === 'weak' ? 'A weaker lagna lord asks you to look after your health and self-belief on purpose; routines and the remedies below help.' : 'It is of middling strength: steady effort brings results.'}`,
      inFirst.length ? `${list(inFirst)} ${inFirst.length > 1 ? 'sit' : 'sits'} in your first house, colouring your looks and manner with ${list(inFirst.map((p) => GRAHA_TEXT[p].karaka.split(',')[0]))}.` : 'No planet sits in your first house, so the lagna lord and the sign itself speak loudest.',
      onLagna.length ? `${list(onLagna)} ${onLagna.length > 1 ? 'aspect' : 'aspects'} (cast a glance, drishti, on) your first house.${onLagna.includes('Jupiter') ? ' Jupiter’s glance is a classic protection.' : ''}` : '',
    ].filter(Boolean),
  })

  // 3. Moon
  const paksha = c.panchang.paksha
  sections.push({
    id: 'moon',
    title: 'Moon sign and nakshatra',
    native: 'चन्द्र राशि · नक्षत्र',
    paragraphs: [
      `Your Moon sign (Janma rashi) is ${signName(moon.sign)}: ${SIGN_TEXT[moon.sign].moon}. The Moon is ${DIGNITY_EN[moon.dignity]}${c.lagnaKnown ? ` in your ${houseName(moon.house)}` : ''}.`,
      `Your birth star (Janma nakshatra) is ${nakName(moon.nak)}, pada ${moon.pada}, ruled by ${moon.nakLord}. Its deity is ${nt.deity} and its symbol ${nt.symbol}. People born under it are ${nt.text}.`,
      `${nakName(moon.nak)} belongs to the ${GANA_TEXT[nt.gana]}; gana is one of the points checked when matching charts for marriage. Your Moon's navamsa (ninth-part) sign is ${signName(moon.d9)}, which refines how feelings show in close relationships.`,
      `You were born in the ${paksha === 'Shukla' ? 'bright half (Shukla paksha), with the Moon waxing' : 'dark half (Krishna paksha), with the Moon waning'} and ${Math.round(moon.sunDistance)}° from the Sun. ${moon.sunDistance >= 72 ? 'A Moon this far from the Sun is counted strong (paksha bala): emotional resilience is good.' : 'A Moon this close to the Sun is counted weaker (paksha bala), so rest, routine and kind company matter more for your peace of mind.'}`,
    ],
  })

  // 4. Sun
  sections.push({
    id: 'sun',
    title: 'Sun: soul and purpose',
    native: 'सूर्य · Surya',
    paragraphs: [
      `Your Sun is in ${signName(sun.sign)}, ${DIGNITY_EN[sun.dignity]}${c.lagnaKnown ? `, in your ${houseName(sun.house)}` : ''}. In Jyotish the Sun is the atma karaka of the natural order, the soul: ${SIGN_TEXT[sun.sign].sun}.`,
      `It sits in ${nakName(sun.nak)} pada ${sun.pada}. ${c.lagnaKnown ? `The Sun in the ${ordinal(sun.house)} puts your sense of purpose into ${HOUSE_TEXT[sun.house - 1].themes}.` : ''} ${sun.deg + c.ayanamsa >= 30 ? `In a Western chart your Sun would be in ${SIGN_EN[(sun.sign + 1) % 12]}; the difference is the ayanamsa.` : `In a Western chart your Sun is also in ${SIGN_EN[sun.sign]}, late in the sign.`}`,
    ],
  })

  // 5. Planets
  sections.push({
    id: 'planets',
    title: 'The nine planets',
    native: 'नवग्रह · Navagraha',
    paragraphs: [
      'Each graha (planet) is judged by its sign dignity, its house and whether it is combust or retrograde. Rahu and Ketu, the Moon’s nodes, always move backwards; this app uses the mean nodes, as most Indian software does by default, and the common view that Rahu is exalted in Taurus and Ketu in Scorpio (schools differ on the nodes).',
    ],
    bullets: GRAHAS.map((p) => {
      const x = g(c, p)
      const f = flags(c, p)
      const st = strength(c, p)
      return `${planetLine(c, p)}${c.lagnaKnown ? `, ${ordinal(x.house)} house` : ''}: ${DIGNITY_EN[x.dignity]}${f.length ? `; ${list(f)}` : ''}. ${p} signifies ${GRAHA_TEXT[p].karaka}. ${st === 'strong' ? `Well placed, it gives ${GRAHA_TEXT[p].strong}.` : st === 'weak' ? `Under strain, it can show as ${GRAHA_TEXT[p].weak}.` : `Mixed: both ${GRAHA_TEXT[p].strong.split(',')[0]} and some ${GRAHA_TEXT[p].weak.split(',')[0]}.`}`
    }),
  })

  // 6. Houses
  sections.push({
    id: 'houses',
    title: 'The twelve houses',
    native: 'भाव · Bhava',
    paragraphs: [
      `Houses are counted whole sign by whole sign from your ${lagnaWord}, as in classical Parashari practice. Each house is read from its lord (the planet ruling its sign) and from the planets in it. Kendras (1st, 4th, 7th, 10th) are the pillars, trikonas (1st, 5th, 9th) bring fortune, and dusthanas (6th, 8th, 12th) bring struggle that builds strength.`,
    ],
    bullets: c.houses.map((h) => {
      const occ = h.occupants
      return `${cap(houseName(h.house))} in ${RASHI[h.sign]} (${SIGN_EN[h.sign]}), about ${HOUSE_TEXT[h.house - 1].themes}. ${lordSentence(c, h.house)}${occ.length ? ` Planets here: ${list(occ.map((p) => `${p}${g(c, p).dignity === 'debilitated' ? ' (debilitated)' : isStrongDignity(g(c, p).dignity) ? ' (strong)' : ''}`))}.` : ''}`
    }),
  })

  // 7. Work and money
  const tenthLord = lordOfHouse(c, 10)
  const d10Lagna = dasamsaSign(c.lagna.lon)
  const careerPlanets = [...new Set<Graha>([...c.houses[9].occupants, tenthLord, SIGN_LORD[d10Lagna]])]
  const moneyLords = [lordOfHouse(c, 2), lordOfHouse(c, 11)]
  const dhana = ex.yogas.filter((y) => y.kind === 'dhana')
  sections.push({
    id: 'work',
    title: 'Work and money',
    native: 'कर्म · धन',
    paragraphs: [
      `The 10th house (Karma bhava) shows your work. Yours is ${signName(c.houses[9].sign)}. ${lordSentence(c, 10)}${c.houses[9].occupants.length ? ` ${list(c.houses[9].occupants)} in the 10th ${c.houses[9].occupants.length > 1 ? 'shape' : 'shapes'} your public role directly.` : ''}`,
      c.lagnaKnown ? `The Dasamsa (D10), the divisional chart for career, rises in ${signName(d10Lagna)}, ruled by ${SIGN_LORD[d10Lagna]}. Together these point to fields such as ${careerPlanets.map((p) => `${CAREER[p].split(', ').slice(0, 3).join(', ')} (${p})`).join('; ')}.` : `Without a birth time the D10 career chart is not reliable; from the Moon, fields such as ${CAREER[tenthLord]} suit you.`,
      `Money is read from the 2nd house (savings, Dhana bhava) and the 11th (income, Labha bhava), ruled by ${list([...new Set(moneyLords)])}. ${moneyLords.map((p, i) => `The ${i === 0 ? '2nd' : '11th'} lord ${p} is in the ${ordinal(g(c, p).house)}, ${DIGNITY_EN[g(c, p).dignity]}.`).join(' ')}`,
      dhana.length ? `You have ${dhana.length} dhana yoga${dhana.length > 1 ? 's (wealth combinations)' : ' (a wealth combination)'}, listed under Yogas below; ${dhana.length > 1 ? 'they work' : 'it works'} best in the dashas of the planets that form them.` : 'No classic dhana yoga is formed, so income tends to follow steady work rather than windfalls; the 11th lord’s dasha is the time to build.',
    ],
  })

  // 8. Relationships
  const seventhLord = lordOfHouse(c, 7)
  const ven = g(c, 'Venus')
  const jup = g(c, 'Jupiter')
  sections.push({
    id: 'love',
    title: 'Love and marriage',
    native: 'कलत्र · विवाह',
    paragraphs: [
      `The 7th house (Kalatra bhava) shows your partner and marriage. Yours is ${signName(c.houses[6].sign)}, so you are drawn to someone ${PARTNER_STYLE[c.houses[6].sign]}. ${lordSentence(c, 7)}${c.houses[6].occupants.length ? ` ${list(c.houses[6].occupants)} in the 7th ${c.houses[6].occupants.length > 1 ? 'colour' : 'colours'} the partner and the way you relate.` : ''}`,
      `Venus (Shukra), the planet of love, is ${DIGNITY_EN[ven.dignity]} in ${SIGN_EN[ven.sign]}${c.lagnaKnown ? `, in your ${ordinal(ven.house)} house` : ''}${ven.combust ? ', and combust, so affection may be felt more than shown' : ''}.${opts.gender === 'female' ? ` Classical texts also read the husband from Jupiter, which is ${DIGNITY_EN[jup.dignity]} in ${SIGN_EN[jup.sign]}.` : ''}`,
      c.lagnaKnown ? `The Navamsa (D9), the chart of marriage and of your inner strength, rises in ${signName(c.lagna.d9)}; its 7th sign, ${SIGN_EN[(c.lagna.d9 + 6) % 12]}, ruled by ${SIGN_LORD[(c.lagna.d9 + 6) % 12]}, is a second view of the spouse.${seventhLord === SIGN_LORD[(c.lagna.d9 + 6) % 12] ? ' Both charts give the same 7th lord, which makes the picture clear.' : ''}` : '',
      `Kuja dosha (the Mars check made before marriage): ${ex.kuja.status === 'present' ? 'present, see Doshas below' : ex.kuja.status === 'cancelled' ? 'formed but cancelled, see Doshas below' : 'not present'}.`,
    ].filter(Boolean),
  })

  // 9. Wellbeing
  const in6 = c.houses[5].occupants
  const in8 = c.houses[7].occupants
  sections.push({
    id: 'health',
    title: 'Wellbeing',
    native: 'आरोग्य · Arogya',
    paragraphs: [
      `Jyotish reads vitality from the lagna, its lord and the Sun, and the mind from the Moon. Your lagna lord is ${strength(c, lagnaLord)}, the Sun ${strength(c, 'Sun')} and the Moon ${strength(c, 'Moon')}.`,
      `${RASHI[L]} as ${lagnaWord} links your constitution with ${['the head and energy levels', 'the throat and neck', 'the lungs, arms and nerves', 'the chest and digestion', 'the heart and spine', 'the gut and digestion', 'the kidneys and lower back', 'the reproductive and eliminative organs', 'the hips and liver', 'the knees, bones and joints', 'the ankles and circulation', 'the feet, sleep and immunity'][L]} in traditional teaching; treat this as a gentle prompt for good habits, not a diagnosis.`,
      in6.length || in8.length ? `${[in6.length ? `${list(in6)} in the 6th` : '', in8.length ? `${list(in8)} in the 8th` : ''].filter(Boolean).join(' and ')} ${in6.length + in8.length > 1 ? 'ask' : 'asks'} for regular rest and care, above all during the ${list([...in6, ...in8])} dasha.` : 'No planet occupies the 6th or 8th house, a calm sign for health.',
      'For any health concern, see a doctor; astrology is for reflection only.',
    ],
  })

  // 10. Yogas
  const ys = ex.yogas
  sections.push({
    id: 'yogas',
    title: 'Yogas: special combinations',
    native: 'योग · Yoga',
    paragraphs: [
      ys.length
        ? `A yoga is a combination of planets with a known result. Only those whose conditions are fully met in your chart are listed. A yoga gives most in the dasha of the planets that form it.`
        : 'None of the major yogas checked here (Gajakesari, Budhaditya, the five Mahapurusha yogas, Raja, Dhana and Neecha Bhanga) is fully formed. That is common and not a bad sign: the planets’ dignity and the dashas carry the chart.',
      c.lagnaKnown ? '' : 'Raja, Dhana and Mahapurusha yogas need the lagna, so they are not checked without a birth time.',
    ].filter(Boolean),
    bullets: ys.map((y) => `${y.name} (${y.gloss}): ${y.formedBy}. ${y.notes.join(' ')}`),
    tone: ys.some((y) => y.strong) ? 'favourable' : undefined,
  })

  // 11. Doshas
  sections.push({
    id: 'doshas',
    title: 'Doshas: afflictions and their cancellations',
    native: 'दोष · Dosha',
    paragraphs: [
      'Doshas are patterns that astrologers check for, above all before marriage. Most are cancelled or softened by other factors, and none decides a life. They are shown with their status so you can read them calmly.',
    ],
    bullets: ex.doshas.map((d) => {
      const st = d.status === 'present' ? 'present' : d.status === 'cancelled' ? 'formed but cancelled' : d.status === 'partial' ? 'partial, so not counted' : 'not present'
      const extra = d.id === 'kaalsarp' && d.status === 'present' ? ' Note that Kaal Sarp is a modern idea not found in the classical texts such as Brihat Parashara Hora Shastra; many astrologers give it little weight.' : d.id === 'kuja' && d.status === 'present' ? ' It is traditionally matched with a partner who has the same dosha, and many say it softens after age 28.' : ''
      return `${d.name} (${d.gloss}): ${st}. ${d.detail}${d.cancellations.length ? ` Cancelled because ${list(d.cancellations)}.` : ''}${extra}`
    }),
  })

  // 12. Dasha
  if (now) {
    const { maha, antar, pratyantar } = now
    const nextAntars = maha.antars.filter((a) => a.start > at).slice(0, 4)
    const mi = c.dasha.mahas.indexOf(maha)
    const nextMaha = c.dasha.mahas[mi + 1]
    sections.push({
      id: 'dasha',
      title: `Life periods: ${maha.lord} and ${antar.lord}`,
      native: 'विंशोत्तरी दशा · Vimshottari',
      paragraphs: [
        `Vimshottari dasha divides a 120-year life into nine planetary periods in a fixed order. You were born in ${nakName(moon.nak)}, ruled by ${c.dasha.balance.lord}, with ${c.dasha.balance.years.toFixed(1)} years of the ${c.dasha.balance.lord} period left. Each period's planet acts through the houses it rules and occupies in your chart.`,
        `Mahadasha (major period): ${maha.lord}, from ${fmtDate(maha.start, tz)} to ${fmtDate(maha.end, tz)}. ${cap(GRAHA_TEXT[maha.lord].dasha)}. ${periodMeaning(c, maha.lord)} ${strength(c, maha.lord) === 'strong' ? `${maha.lord} is strong in your chart, so this is one of your better periods.` : strength(c, maha.lord) === 'weak' ? `${maha.lord} is under strain in your chart, so results come with effort; the remedies below are aimed at it.` : ''}`,
        `Antardasha (sub-period): ${antar.lord}, from ${fmtDate(antar.start, tz)} to ${fmtDate(antar.end, tz)}. ${maha.lord === antar.lord ? `The first sub-period repeats the major lord, so its themes are at their purest.` : `${cap(GRAHA_TEXT[antar.lord].dasha.split(';')[0])}, coloured by ${maha.lord}. ${periodMeaning(c, antar.lord)}`} ${(() => {
          const h = houseFrom(g(c, maha.lord).sign, g(c, antar.lord).sign)
          if (maha.lord === antar.lord) return ''
          return [6, 8, 12].includes(h) ? `${antar.lord} sits ${ordinal(h)} from ${maha.lord}, a tense angle, so expect some friction between the two agendas.` : [1, 5, 9, 4, 7, 10, 11].includes(h) ? `${antar.lord} sits ${ordinal(h)} from ${maha.lord}, a helpful angle, so the two work together.` : ''
        })()}`,
        `Pratyantardasha (sub-sub-period): ${pratyantar.lord}, until ${fmtDate(pratyantar.end, tz)}.`,
        nextMaha ? `Next major period: ${nextMaha.lord} from ${fmtDate(nextMaha.start, tz)}: ${GRAHA_TEXT[nextMaha.lord].dasha.split(';')[0]}.` : '',
      ].filter(Boolean),
      bullets: nextAntars.map((a) => `${maha.lord}–${a.lord} from ${fmtDate(a.start, tz)} to ${fmtDate(a.end, tz)}: ${GRAHA_TEXT[a.lord].dasha.split(';')[0]}${!c.lagnaKnown ? '' : housesRuled(c, a.lord).length ? `; ${a.lord} rules your ${list(housesRuled(c, a.lord).map(ordinal))} house${housesRuled(c, a.lord).length > 1 ? 's' : ''}` : `; ${a.lord} acts for ${SIGN_LORD[g(c, a.lord).sign]}, the lord of its sign`}.`),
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
    title: curr?.kind === 'sade-sati' ? 'Sade Sati: now running' : 'Saturn and Sade Sati',
    native: 'साढ़े साती · Sade Sati',
    tone: curr?.kind === 'sade-sati' ? 'challenging' : undefined,
    paragraphs: [
      `Sade Sati ("seven and a half") is Saturn's passage through the sign before your Moon, your Moon sign and the sign after it, about seven and a half years in all. It comes roughly every thirty years and is a time of pressure that builds maturity.`,
      `Saturn is now in ${signName(sat.sign)}, the ${ordinal(sat.house)} sign from your Moon. ${curr?.kind === 'sade-sati' ? `Your Sade Sati runs from ${fmtDate(curr.start, tz)} to ${fmtDate(curr.end, tz)}${currPart ? `, and you are in ${SADE_SATI_TEXT[currPart.house]}` : ''}.` : curr?.kind === 'ashtama' ? `This is Ashtama Shani (Saturn 8th from the Moon, often called small panoti, until ${fmtDate(curr.end, tz)}): a testing two and a half years for health and plans; go carefully.` : curr?.kind === 'kantaka' ? `This is Kantaka Shani (Saturn 4th from the Moon, until ${fmtDate(curr.end, tz)}): home and peace of mind need extra care.` : 'You are not in Sade Sati now.'}`,
      nextSS ? `Your next Sade Sati begins on ${fmtDate(nextSS.start, tz)}.` : '',
      'Saturn rewards honest work, patience and service. The traditional help is the Hanuman Chalisa or Shani mantra on Saturdays, and charity to the elderly and to working people.',
    ].filter(Boolean),
    bullets: lifeSS.map((p) => phaseLine(p, tz)),
  })

  // 14. Birth panchang
  const pc = c.panchang
  const tg = ((pc.tithi - 1) % 15) % 5
  sections.push({
    id: 'panchang',
    title: 'Birth panchang: the five limbs of your birth day',
    native: 'जन्म पञ्चाङ्ग · Panchang',
    paragraphs: ['The panchang (five limbs) is the Hindu almanac of the moment. Each limb of your birth time adds a quality.'],
    bullets: [
      `Tithi (lunar day): ${pc.paksha} ${pc.tithiName}, the ${ordinal(((pc.tithi - 1) % 15) + 1)} day of the ${pc.paksha === 'Shukla' ? 'waxing' : 'waning'} Moon, a ${TITHI_GROUP[tg]} tithi, ${TITHI_GROUP_TEXT[tg]}.`,
      `Vara (weekday, from sunrise): ${VARA[pc.vara]} (${WEEKDAY_EN[pc.vara]}), ${VARA_TEXT[pc.vara]}.${pc.sunrise ? ` Sunrise that day was at ${fmtTime(pc.sunrise, tz)}.` : ''}`,
      `Nakshatra: ${nakName(pc.nakshatra)}, ruled by ${moon.nakLord}.`,
      `Yoga (Sun plus Moon): ${YOGAS[pc.yoga]} (${YOGA_GLOSS[pc.yoga]}).`,
      `Karana (half a tithi): ${karanaName(pc.karana)}, ${KARANA_GLOSS[karanaName(pc.karana)]}.`,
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
    title: 'Gentle remedies',
    native: 'उपाय · Upaya',
    paragraphs: [
      'Remedies in Jyotish aim to steady the mind and align habits with a planet’s good side. The simple ones below are mantra (a short prayer to repeat, often 108 times), the planet’s day, its colour and charity. They are chosen for your current period lords, your lagna lord and any weak planet.',
      'Gemstones are often sold as remedies; this app does not recommend buying any. The classics put mantra, charity and right action first, and a wrong stone is said to do harm.',
    ],
    bullets: picks.map((p) => `${p} (${GRAHA_SA[p]}): ${GRAHA_TEXT[p].mantra}; on ${GRAHA_TEXT[p].day}s; wear or keep ${GRAHA_TEXT[p].colour}; give ${GRAHA_TEXT[p].charity}.`),
  })

  const headline = `${RASHI[L]} ${c.lagnaKnown ? 'lagna' : 'Moon (no lagna)'}, Moon in ${RASHI[moon.sign]} in ${nakName(moon.nak)}${now ? `; ${now.maha.lord}–${now.antar.lord} period now` : ''}${curr?.kind === 'sade-sati' ? '; Sade Sati running' : ''}`
  const plain = vedicPlain(c, ex, { gender: opts.gender, today, strength })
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

