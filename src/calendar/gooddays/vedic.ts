// Hindu muhurta: the five limbs of the panchang (tithi, nakshatra, weekday, yoga, karana) judged
// for the activity by the classical rules (Muhurta Chintamani and the common panchang practice),
// Tara Bala and Chandra Bala for the person, the season bars on weddings and house-warming
// (Kharmas, Chaturmas, Adhika masa, Venus or Jupiter combust), Panchaka, and the best window of
// the day in good choghadiya (or Abhijit), clear of Rahu Kalam, Yamaganda, Gulika and Vishti (Bhadra).
import { ABHIJIT_USE, CHOG_USE, RAHU_KALAM_USE } from './hourUse'
import { LUNAR_MONTHS, TARAS, panchangMonth, personalDay, type Limb, type PanchangDay } from '../../systems/vedic/panchang'
import { NAKSHATRAS, YOGAS, fmtTime, karanaName, siderealLon, sunMoon, tithiName } from '../../systems/vedic/vedic'
import { sunDay } from './sun'
import { Tally, type ArtDay, type DayCtx, type Place, type SlotRating, type TimeSlot } from './types'
import { forPurpose, ruleId } from '../purposes'

const cache = new Map<string, PanchangDay[]>()
export function panchangDay(d: { year: number; month: number; day: number }, place: Place): PanchangDay {
  const k = `${place.latitude},${place.longitude},${place.timeZone},${d.year}-${d.month}`
  let days = cache.get(k)
  if (!days) {
    days = panchangMonth(d.year, d.month, place)
    cache.set(k, days)
  }
  return days[d.day - 1]
}

// Nakshatra classes (0 = Ashwini … 26 = Revati), as Muhurta Chintamani groups them.
const FIXED = [3, 11, 20, 25] // Dhruva: Rohini, the three Uttaras
const MOVABLE = [6, 14, 21, 22, 23] // Chara: Punarvasu, Swati, Shravana, Dhanishtha, Shatabhisha
const FIERCE = [1, 9, 10, 19, 24] // Ugra: Bharani, Magha, the three Purvas
const MIXED = [2, 15] // Mishra: Krittika, Vishakha
const SWIFT = [0, 7, 12] // Kshipra: Ashwini, Pushya, Hasta
const SOFT = [4, 13, 16, 26] // Mridu: Mrigashira, Chitra, Anuradha, Revati
const SHARP = [5, 8, 17, 18] // Tikshna: Ardra, Ashlesha, Jyeshtha, Mula
const CLASS = (n: number) =>
  FIXED.includes(n) ? 'fixed (Dhruva)' : MOVABLE.includes(n) ? 'movable (Chara)' : FIERCE.includes(n) ? 'fierce (Ugra)' : MIXED.includes(n) ? 'mixed (Mishra)' : SWIFT.includes(n) ? 'swift (Kshipra)' : SOFT.includes(n) ? 'soft (Mridu)' : 'sharp (Tikshna)'

/** Nakshatras suited to each activity. */
const NAK: Record<string, number[]> = {
  any: [...FIXED, ...SWIFT, ...SOFT, ...MOVABLE],
  wedding: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], // the eleven Vivaha nakshatras
  engagement: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26],
  business: [...SWIFT, ...FIXED, ...SOFT],
  contract: [...SWIFT, ...FIXED, ...SOFT],
  money: [...SWIFT, ...FIXED, ...SOFT],
  move: [3, 4, 11, 13, 16, 20, 25, 26], // Griha pravesh: fixed and soft
  property: [...FIXED, ...SOFT, ...SWIFT],
  renovation: [...FIXED, ...SOFT, 7, 12, 14, 22, 23], // Vastu: foundation
  travel: [0, 4, 6, 7, 12, 16, 21, 22, 26], // Yatra
  job: [...FIXED, ...SWIFT, ...SOFT],
  interview: [...SWIFT, ...SOFT, ...MOVABLE],
  launch: [...SWIFT, ...MOVABLE, ...SOFT],
  study: [0, 4, 6, 7, 12, 13, 14, 21, 22, 23, 26], // Vidyarambha
  medical: [...SWIFT, ...SOFT, ...MOVABLE],
  bed: [...FIXED, ...SOFT],
  haircut: [0, 4, 6, 7, 12, 13, 14, 17, 21, 22, 23, 26], // Kshaura
  prayer: [7, 21, 26, 3, 16],
  planting: [...FIXED, ...SOFT, ...SWIFT, 18],
  pets: [...SWIFT, ...SOFT, ...MOVABLE],
  lawsuit: [...FIXED, ...SWIFT],
  funeral: [],
  // Samskaras and purchases with nakshatra lists of their own; the rest use their base purpose's list.
  naming: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], // Namakarana
  solidfood: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], // Annaprashana
  car: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], // Vahana: fixed, swift, soft and movable
  gold: [0, 3, 6, 7, 11, 12, 13, 14, 16, 20, 22, 25, 26], // Abhushana (jewellery)
}
const STARTS = new Set(['any', 'wedding', 'engagement', 'business', 'contract', 'money', 'move', 'property', 'renovation', 'travel', 'job', 'interview', 'launch', 'study', 'bed', 'planting', 'pets'])
const SAMSKARA = new Set(['wedding', 'engagement', 'move']) // weddings and house-warming carry the season bars
const RIKTA = [4, 9, 14, 19, 24, 29]
const GOOD_TITHI = [2, 3, 5, 7, 10, 11, 12, 13, 15, 17, 18, 20, 22]

const isVishti = (k: number) => k > 0 && k < 57 && k % 7 === 0
/** Start and end of each limb (the first began before sunrise). */
function spans(limbs: Limb[], sunrise: number, nextSunrise: number) {
  return limbs.map((l, i) => ({ index: l.index, from: i === 0 ? sunrise - 12 * 3_600_000 : limbs[i - 1].ends!, to: l.ends ?? nextSunrise + 12 * 3_600_000 }))
}
const at = (s: ReturnType<typeof spans>, t: number) => (s.find((x) => t >= x.from && t < x.to) ?? s[s.length - 1]).index

export function vedicDay(ctx: DayCtx): ArtDay {
  const pid = ruleId(ctx.purpose)
  const t = new Tally()
  const d = panchangDay(ctx.date, ctx.place)
  const tz = ctx.place.timeZone
  const start = STARTS.has(pid)
  const H = 3_600_000
  const tithi = d.tithis[0].index
  const nak = d.nakshatras[0].index
  const yoga = d.yogas[0].index
  const paksha = tithi <= 15 ? 'Shukla' : 'Krishna'

  // Tithi at sunrise.
  const tn = `${paksha} ${tithiName(tithi)}`
  if (tithi === 30) {
    if (pid === 'prayer' || pid === 'funeral') t.good(1, 'Amavasya (new moon): the day for rites to the ancestors.')
    else t.bad(4, 'Amavasya (new moon): no new starts.')
  } else if (RIKTA.includes(tithi)) {
    if (start) t.bad(3, `${tn} is a Rikta (empty) tithi: avoided for auspicious starts.`)
  } else if (GOOD_TITHI.includes(tithi) && start) t.good(2, `${tn}: a favourable tithi.`)
  if (start && SAMSKARA.has(pid) && tithi > 20 && tithi < 30) t.bad(1, `${tn}: late in the waning fortnight, weaker for weddings and house-warming.`)
  if (pid === 'prayer' && d.special.includes('Ekadashi')) t.good(3, 'Ekadashi: a day of fasting and devotion.')
  if (pid === 'prayer' && d.special.includes('Purnima')) t.good(2, 'Purnima (full moon): a holy day for worship.')
  if (start && d.special.includes('Sankranti')) t.bad(2, 'Sankranti (the Sun changes sign today): avoided for muhurta.')

  // Nakshatra at sunrise.
  const list = forPurpose(NAK, ctx.purpose)
  const nn = `${NAKSHATRAS[nak]}, a ${CLASS(nak)} nakshatra`
  if (list.includes(nak)) t.good(3, `The Moon is in ${nn}, classically suited to this.`)
  else if (start && (FIERCE.includes(nak) || SHARP.includes(nak)) && pid !== 'lawsuit') t.bad(2, `The Moon is in ${nn}, avoided for gentle and auspicious work.`)
  else if (pid !== 'funeral') t.good(0, `The Moon is in ${nn}.`)
  if (d.nakshatras.length > 1 && d.nakshatras[0].ends) t.reasons.push(`It moves into ${NAKSHATRAS[d.nakshatras[1].index]} at ${fmtTime(d.nakshatras[0].ends, tz)}.`)

  // Weekday (vara).
  const wd = ctx.weekday
  if (start && [1, 3, 4, 5].includes(wd)) t.good(1, `${['', 'Monday (Moon)', '', 'Wednesday (Mercury)', 'Thursday (Jupiter)', 'Friday (Venus)'][wd]}: a benefic weekday.`)
  if (start && (wd === 2 || wd === 6)) t.bad(1, `${wd === 2 ? 'Tuesday (Mars)' : 'Saturday (Saturn)'}: a harsh weekday for auspicious starts.`)
  if (ctx.purpose.id === 'loan' && wd === 2) t.bad(2, 'Tuesday (Mangalvar): custom holds that a loan taken on a Tuesday is hard to clear.')
  if (ctx.purpose.id === 'repay' && wd === 2) t.good(2, 'Tuesday (Mangalvar): custom holds that a debt repaid on a Tuesday does not come back.')
  if (pid === 'haircut' && (wd === 2 || wd === 6)) t.block(`No haircut on a ${wd === 2 ? 'Tuesday' : 'Saturday'} by the Kshaura rules.`)

  // Yoga.
  if (yoga === 16 || yoga === 26) {
    if (start) t.block(`${YOGAS[yoga]} yoga: one of the two great evil yogas (Mahapata), never used for muhurta.`)
  } else if ([0, 5, 8, 9, 12, 14, 18].includes(yoga) && start) t.bad(1.5, `${YOGAS[yoga]} yoga at sunrise: counted inauspicious.`)
  else if ([15, 20, 22, 23, 24].includes(yoga)) t.good(1, `${YOGAS[yoga]} yoga: an auspicious yoga.`)

  // Karana: Vishti (Bhadra).
  const ks = spans(d.karanas, d.sunrise, d.nextSunrise)
  const localMid = sunDay(ctx.date, ctx.place).midnight
  const from = ctx.daytimeOnly ? Math.max(d.sunrise, localMid + 7 * H) : d.sunrise
  const to = ctx.daytimeOnly ? localMid + 21 * H : d.sunset
  const vishti = ks.filter((k) => isVishti(k.index) && k.to > from && k.from < to)
  for (const v of vishti) {
    const a = Math.max(v.from, from)
    const b = Math.min(v.to, to)
    const share = (b - a) / (to - from)
    const text = `Vishti (Bhadra) karana ${fmtTime(Math.max(v.from, localMid), tz)}–${v.to < localMid + 24 * H ? fmtTime(v.to, tz) : 'after midnight'}: no auspicious work in that time.`
    if (start && share > 0.6) t.bad(3, text)
    else if (start) t.bad(1, text)
    else t.warnings.push(text)
  }

  // Personal: Tara Bala and Chandra Bala.
  const pv = ctx.person?.vedic
  if (pv) {
    const p = personalDay(pv.nak, pv.moonSign, d)
    const T = TARAS[p.tara]
    if (T.good === true) t.good(1.5, `Tara Bala: ${T.name} (${T.en}) from your birth star ${NAKSHATRAS[pv.nak]}, ${T.text}.`)
    else if (T.good === false) {
      if (p.tara === 6 && start) t.block(`Tara Bala: ${T.name} (${T.en}) from your birth star, ${T.text}.`)
      else t.bad(2, `Tara Bala: ${T.name} (${T.en}) from your birth star, ${T.text}.`)
    } else t.warnings.push(`Tara Bala: ${T.name} (${T.en}), ${T.text}.`)
    if (p.cb.house === 8) {
      if (start) t.block(`Chandrashtama: the Moon is in the 8th sign from your Moon, the most sensitive days of the month.`)
      else t.bad(2, 'Chandrashtama: the Moon is in the 8th sign from your Moon.')
    } else if (p.cb.good) t.good(1, `Chandra Bala: the Moon is ${p.cb.house}${['', 'st', 'nd', 'rd'][p.cb.house] ?? 'th'} from your Moon, a strong Moon for you.`)
    else if (p.cb.good === false) t.bad(1, `Chandra Bala: ${p.cb.label} (${p.cb.house}th from your Moon).`)
  }

  // Season bars for weddings and house-warming (widely kept in North India).
  if (SAMSKARA.has(pid)) {
    if (d.sunSign === 8 || d.sunSign === 11) t.bad(4, `Kharmas: the Sun is in ${d.sunSign === 8 ? 'Dhanu (Sagittarius)' : 'Meena (Pisces)'}, a month when weddings and house-warming are not held.`)
    const m = d.amanta.month
    if ((m === 3 && tithi >= 11) || m === 4 || m === 5 || m === 6 || (m === 7 && tithi < 11)) t.bad(3, `Chaturmas (${LUNAR_MONTHS[m]}): the gods' sleep from Devshayani to Prabodhini Ekadashi; weddings and house-warming wait.`)
    if (d.amanta.adhika) t.bad(3, `Adhika (extra) ${LUNAR_MONTHS[m]}: the leap month is avoided for ceremonies.`)
    const noon = (d.sunrise + d.sunset) / 2
    const sun = sunMoon(noon).sun
    const dist = (g: 'Venus' | 'Jupiter') => {
      const x = Math.abs(((siderealLon(g, noon) - sun + 540) % 360) - 180)
      return x
    }
    if (dist('Venus') < 10) t.bad(4, 'Shukra asta: Venus is combust (too close to the Sun); weddings and house-warming are not held.')
    if (dist('Jupiter') < 11) t.bad(4, 'Guru asta: Jupiter is combust (too close to the Sun); weddings and house-warming are not held.')
  }

  // Panchaka: the Moon in Aquarius or Pisces (from the second half of Dhanishtha to Revati).
  if (d.moonSign === 10 || d.moonSign === 11) {
    if (pid === 'funeral') t.bad(3, 'Panchaka: the Moon is in Aquarius or Pisces; a cremation now needs the five-effigy remedy.')
    if (pid === 'bed' || pid === 'renovation') t.bad(2, `Panchaka: no ${pid === 'bed' ? 'making or setting a bed' : 'roofing'} while the Moon is in Aquarius or Pisces.`)
    if (pid === 'travel') t.warnings.push('Panchaka: do not set out towards the south.')
  }

  // Best window: inside the usable hours, clear of Rahu Kalam, Yamaganda, Gulika and Vishti, and
  // within good choghadiya (or Abhijit muhurta), so it falls on slots rated good.
  const prevDay = panchangDay(addDays(ctx.date, -1), ctx.place)
  const slots = muhurtaSlots(ctx, d, prevDay, localMid, ks)
  const ns = spans(d.nakshatras, d.sunrise, d.nextSunrise)
  const free: [number, number][] = []
  for (const sl of slots) {
    if (sl.rating !== 'good') continue
    const a = Math.max(from, localMid + sl.from * 60_000)
    const b = Math.min(to, localMid + sl.to * 60_000)
    if (b <= a) continue
    const last = free[free.length - 1]
    if (last && last[1] === a) last[1] = b
    else free.push([a, b])
  }
  let best: string | undefined
  let bestScore = -Infinity
  for (const [a, b] of free) {
    if (b - a < 24 * 60_000) continue
    const mid = (a + b) / 2
    let s = (b - a) / H / 4
    const ab = d.abhijit
    const hasAbhijit = wd !== 3 && ab[0] >= a - 60_000 && ab[1] <= b + 60_000
    if (hasAbhijit) s += 2
    if (list.includes(at(ns, mid))) s += 2
    if (s > bestScore) {
      bestScore = s
      const end = Math.min(b, a + 3 * H)
      const w = hasAbhijit && ab[0] > end ? [ab[0], ab[1]] : [a, end]
      best = `${fmtTime(w[0], tz)}–${fmtTime(w[1], tz)}${hasAbhijit && w[0] === ab[0] ? ' (Abhijit muhurta)' : hasAbhijit ? ', taking in Abhijit muhurta' : ''}, clear of Rahu Kalam ${fmtTime(d.rahuKalam[0], tz)}–${fmtTime(d.rahuKalam[1], tz)}${vishti.length ? ' and Bhadra' : ''}`
    }
  }
  t.reasons.unshift(`Panchang at sunrise (${fmtTime(d.sunrise, tz)}): ${tn}, ${NAKSHATRAS[nak]}, ${YOGAS[yoga]} yoga, ${karanaName(d.karanas[0].index)} karana.`)
  return t.done('vedic', [6, 3, -1.5], { best, slots, slotsNote: SLOTS_NOTE })
}

const SLOTS_NOTE =
  'The day and night choghadiya (eight each, from sunrise and from sunset, as most North Indian panchangs give them), with Rahu Kalam, Yamaganda, Gulika and Vishti (Bhadra) marked poor and Abhijit muhurta good; before sunrise it is still the previous Hindu day\'s night.'

const addDays = (d: { year: number; month: number; day: number }, n: number) => {
  const t = new Date(Date.UTC(d.year, d.month - 1, d.day + n))
  return { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate() }
}

/** The seven choghadiya in their running order, each with its planet and plain meaning. */
const CHOG = [
  { name: 'Udveg', en: 'anxiety', lord: 'Sun' },
  { name: 'Chal', en: 'moving', lord: 'Venus' },
  { name: 'Labh', en: 'gain', lord: 'Mercury' },
  { name: 'Amrit', en: 'nectar', lord: 'Moon' },
  { name: 'Kaal', en: 'loss', lord: 'Saturn' },
  { name: 'Shubh', en: 'auspicious', lord: 'Jupiter' },
  { name: 'Rog', en: 'illness', lord: 'Mars' },
] as const
// The day sequence runs Udveg, Chal, Labh, Amrit, Kaal, Shubh, Rog and starts with the weekday
// lord's choghadiya; the night sequence runs Udveg, Shubh, Amrit, Chal, Rog, Kaal, Labh and starts
// with the choghadiya of the lord of the fifth weekday on.
const DAY_SEQ = [0, 1, 2, 3, 4, 5, 6]
const NIGHT_SEQ = [0, 5, 3, 1, 6, 4, 2]
const DAY_START = [0, 3, 6, 2, 5, 1, 4] // Sunday … Saturday, index into CHOG
const WEEKDAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

function chogRating(c: number, pid: string): { rating: SlotRating; note: string } {
  const n = CHOG[c].name
  if (n === 'Amrit') return { rating: 'good', note: 'the best choghadiya, good for all work' }
  if (n === 'Shubh') return { rating: 'good', note: 'auspicious, good for ceremonies and starts' }
  if (n === 'Labh') return { rating: 'good', note: 'gain, good for business and study' }
  if (n === 'Chal') return pid === 'travel' ? { rating: 'good', note: 'moving, the choghadiya for travel' } : { rating: 'fair', note: 'moving: neutral, best for travel' }
  if (n === 'Udveg') return ['job', 'interview', 'lawsuit'].includes(pid) ? { rating: 'fair', note: 'anxiety, but held good for dealings with government' } : { rating: 'poor', note: 'anxiety: avoided for new work' }
  if (n === 'Kaal') return { rating: 'poor', note: 'loss: avoided for new work' }
  return { rating: 'poor', note: 'illness: avoided for new work' }
}

type Span = { from: number; to: number; c: number; night: boolean; vara: number }
/** The eight choghadiya between two moments, the sequence starting at `first`. */
function eight(a: number, b: number, first: number, seq: number[], night: boolean, vara: number): Span[] {
  const len = (b - a) / 8
  const k = seq.indexOf(first)
  return Array.from({ length: 8 }, (_, i) => ({ from: a + i * len, to: a + (i + 1) * len, c: seq[(k + i) % 7], night, vara }))
}

/**
 * The civil day (local midnight to midnight) as choghadiya: the end of the previous Hindu day's night
 * until sunrise, the eight day choghadiya, then the night ones until midnight. Rahu Kalam, Yamaganda,
 * Gulika and Vishti karana override to poor; Abhijit muhurta (not on Wednesday) to good.
 */
function muhurtaSlots(ctx: DayCtx, d: PanchangDay, prev: PanchangDay, mid: number, ks: ReturnType<typeof spans>): TimeSlot[] {
  const pid = ruleId(ctx.purpose)
  const wd = ctx.weekday
  const pw = (wd + 6) % 7
  const chog: Span[] = [
    ...eight(prev.sunset, d.sunrise, DAY_START[(pw + 4) % 7], NIGHT_SEQ, true, pw),
    ...eight(d.sunrise, d.sunset, DAY_START[wd], DAY_SEQ, false, wd),
    ...eight(d.sunset, d.nextSunrise, DAY_START[(wd + 4) % 7], NIGHT_SEQ, true, wd),
  ]
  const pks = spans(prev.karanas, prev.sunrise, d.sunrise)
  // A karana running over sunrise shows in both lists, its true start in yesterday's and its true end in today's.
  const pv = pks.filter((k) => isVishti(k.index))
  const vishti = [...pv.filter((k) => k.to <= d.sunrise), ...ks.filter((k) => isVishti(k.index))].map((k) => {
    const y = pv.find((p) => p.index === k.index && p.to > d.sunrise)
    return [y ? Math.max(y.from, k.from) : k.from, k.to] as [number, number]
  })
  const bars: { name: string; note: string; at: [number, number][] }[] = [
    { name: 'Rahu Kalam', note: "Rahu's period: no new starts", at: [d.rahuKalam] },
    { name: 'Yamaganda', note: "Yama's period: no new starts", at: [d.yamaganda] },
    { name: 'Gulika Kalam', note: "Gulika's period (Saturn's son): avoided for new starts", at: [d.gulika] },
    { name: 'Vishti (Bhadra)', note: 'Vishti karana: no auspicious work', at: vishti },
  ]
  const abhijit = wd !== 3 ? d.abhijit : null
  const toMin = (t: number) => Math.min(1440, Math.max(0, Math.floor((t - mid) / 60_000)))
  const cuts = new Set<number>([0, 1440])
  for (const c of chog) cuts.add(toMin(c.from)).add(toMin(c.to))
  for (const b of bars) for (const [a, z] of b.at) cuts.add(toMin(a)).add(toMin(z))
  if (abhijit) cuts.add(toMin(abhijit[0])).add(toMin(abhijit[1]))
  const pts = [...cuts].sort((a, b) => a - b)
  const inside = (m: number, [a, z]: [number, number]) => toMin(a) <= m && m < toMin(z)
  const out: TimeSlot[] = []
  for (let i = 0; i + 1 < pts.length; i++) {
    const from = pts[i]
    const to = pts[i + 1]
    const c = chog.find((x) => from >= toMin(x.from) && from < toMin(x.to)) ?? chog[chog.length - 1]
    const cName = `${CHOG[c.c].name} choghadiya (${CHOG[c.c].en})`
    const whose = c.vara !== wd ? `, ${WEEKDAY[c.vara]}'s night` : c.night ? ', night' : ''
    const hit = bars.filter((b) => b.at.some((r) => inside(from, r)))
    let slot: TimeSlot
    if (hit.length) slot = { from, to, rating: 'poor', label: hit.map((b) => b.name).join(' + '), note: hit[0].note, use: RAHU_KALAM_USE }
    else if (abhijit && inside(from, abhijit)) slot = { from, to, rating: 'good', label: 'Abhijit muhurta', note: 'the victorious midday muhurta, good for any start', use: ABHIJIT_USE }
    else slot = { from, to, label: `${cName}${whose}`, ...chogRating(c.c, pid), use: CHOG_USE[CHOG[c.c].name] }
    const last = out[out.length - 1]
    if (last && last.label === slot.label && last.rating === slot.rating && last.note === slot.note && last.to === from) last.to = to
    else out.push(slot)
  }
  return out
}

