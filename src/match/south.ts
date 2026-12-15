// Compatibility in the Thai and Hindu arts: Thai birth-day planets and ทักษา, and the Vedic
// Ashtakoota (Guna Milan, 36 points) with the Mangal dosha check.
import { thaiChart, DAY_PLANET_EN, DAY_PLANET_TH, SIGN_EN, S } from '../systems/thai/thai'
import { vedicFromChart } from '../systems/vedic/reading'
import { kujaDosha } from '../systems/vedic/yogas'
import { NAKSHATRAS, RASHI, SIGN_EN as V_SIGN_EN, SIGN_LORD, type Graha, type VedicChart } from '../systems/vedic/vedic'
import { TARAS, taraOf } from '../systems/vedic/panchang'
import { finish, good, hard, note, type ArtMatch, type MatchPerson, type MatchPoint, type MatchTone, type Purpose } from './types'

// ---------- Thai ----------

type Place = (typeof S.TAKSA_PLACES)[number]
const PLACE: Record<Place, { en: string; love: number; business: number; text: string }> = {
  บริวาร: { en: 'family and followers', love: 4, business: 4, text: 'part of the same circle' },
  อายุ: { en: 'life and health', love: 4, business: 3, text: 'a steady, everyday presence' },
  เดช: { en: 'power and standing', love: 5, business: 7, text: 'raises standing and confidence' },
  ศรี: { en: 'luck and charm', love: 10, business: 8, text: 'brings luck and good fortune' },
  มูละ: { en: 'roots and property', love: 5, business: 6, text: 'helps build a home base and savings' },
  อุตสาหะ: { en: 'effort and work', love: 3, business: 8, text: 'makes for hard work together' },
  มนตรี: { en: 'patrons and protection', love: 10, business: 10, text: 'protects, advises and backs up' },
  กาลกิณี: { en: 'misfortune', love: -15, business: -15, text: 'brings setbacks and quarrels, the worst place for a partner' },
}
const PAIR_WEIGHT = { mit: 15, sompon: 10, thatu: 5, sattru: -12 } as const
const PAIR_EN = { mit: 'friends', sompon: 'a well-matched pair', thatu: 'the same element', sattru: 'enemies' } as const

const dayName = (p: S.DayPlanet) => `${DAY_PLANET_EN[p]} (${DAY_PLANET_TH[p]})`

/** Thai sign relation, counted inclusively as Thai astrologers count. */
function signPoint(label: string, a: MatchPerson, sa: number, b: MatchPerson, sb: number): MatchPoint {
  const kind = S.aspect(sa, sb)
  const n = S.signCount(sa, sb)
  const head = `${label}: ${a.name} ${SIGN_EN[sa]} (${S.SIGN_TH[sa]}), ${b.name} ${SIGN_EN[sb]} (${S.SIGN_TH[sb]})`
  if (kind === 'kum') return good(`${head}, the same sign (กุม): alike in outlook.`, 4)
  if (kind === 'trikon') return good(`${head}, in ตรีโกณ (trine, five signs apart): the easiest harmony.`, 8)
  if (kind === 'yok') return good(`${head}, in โยค (three signs apart): helpful and friendly.`, 5)
  if (kind === 'leng') return note(`${head}, facing each other (เล็ง): strong attraction with some tension.`)
  if (n === 6 || n === 8) return hard(`${head}, six and eight signs apart: a hard angle that brings friction.`, 6)
  return hard(`${head}, next to each other (two and twelve): little in common.`, 3)
}

export function thaiMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch | null {
  const ta = thaiChart(a.chart)
  const tb = thaiChart(b.chart)
  const pa = ta.weekday.planet
  const pb = tb.weekday.planet
  const points: MatchPoint[] = []
  const head = `Born on ${dayName(pa)} and ${dayName(pb)}`
  if (pa === pb) points.push(good(`${head}: the same birth day, so you think alike.`, 5))
  for (const k of S.planetPair(pa, pb)) {
    const w = PAIR_WEIGHT[k]
    const t = `${head}: ${S.PAIR_TH[k]}, the two planets are ${PAIR_EN[k]}.`
    points.push(w > 0 ? good(t, w) : hard(t, -w))
  }
  for (const [me, mine, other, theirs] of [[a, pa, b, pb], [b, pb, a, pa]] as const) {
    if (mine === theirs) continue
    const place = S.taksaPlace(mine, theirs)
    const info = PLACE[place]
    const w = info[purpose]
    const t = `In ${me.name}'s ทักษา, ${other.name}'s birth day falls on ${place} (${info.en}): ${other.name} ${info.text}.`
    points.push(w > 0 ? good(t, w) : hard(t, -w))
  }
  if (ta.lagna && tb.lagna) points.push(signPoint('Rising signs (ลัคนา)', a, ta.lagna.sign, b, tb.lagna.sign))
  else {
    const ma = ta.planets.find((p) => p.key === 'moon')!.sign
    const mb = tb.planets.find((p) => p.key === 'moon')!.sign
    points.push(signPoint('Moon signs (the rising sign needs both birth times)', a, ma, b, mb))
  }
  return finish({ art: 'thai', name: 'Thai', native: 'ดวงคู่', method: 'the birth-day planets as a Thai pair, each one’s place in the other’s ทักษา, and the rising signs', points, purpose })
}

// ---------- Vedic Ashtakoota ----------
// Tables follow the North Indian practice as coded in the open-source PyJHora (after saravali.de)
// and Drik Panchang's koota pages; Tara uses the classic count (3rd, 5th and 7th stars are bad).

const VARNA = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'] as const
const VARNA_RANK: Record<(typeof VARNA)[number], number> = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 }
const varnaOf = (sign: number) => VARNA[sign % 4]

const VASHYA = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'] as const
const VASHYA_EN = ['four-footed', 'human', 'water', 'wild', 'insect'] as const
/** Vashya group from the sidereal Moon longitude: Sagittarius and Capricorn split at 15°. */
export function vashyaOf(lon: number): number {
  const sign = Math.floor(lon / 30) % 12
  const deg = lon % 30
  if (sign === 8) return deg < 15 ? 1 : 0
  if (sign === 9) return deg < 15 ? 0 : 2
  return [0, 0, 1, 2, 3, 1, 1, 4, 0, 0, 1, 2][sign]
}
/** [girl][boy], saravali.de via PyJHora. */
const VASHYA_TABLE = [
  [2, 0.5, 1, 0, 2],
  [0.5, 2, 0, 0, 0],
  [1, 0, 2, 2, 2],
  [0, 0, 2, 2, 0],
  [1, 0, 1, 0, 2],
]

const YONI = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'] as const
const YONI_OF = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1]
/** [girl][boy]; the table is symmetric. */
const YONI_TABLE = [
  [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 1, 3, 2, 1],
  [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  [1, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
]

const MAITRI_ORDER: Graha[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn']
/** By the lords of the two Moon signs; symmetric. */
const MAITRI_TABLE = [
  [5, 5, 5, 4, 5, 0, 0],
  [5, 5, 4, 1, 4, 0.5, 0.5],
  [5, 4, 5, 0.5, 5, 3, 0.5],
  [4, 1, 0.5, 5, 0.5, 5, 4],
  [5, 4, 5, 0.5, 5, 0.5, 3],
  [0, 0.5, 3, 5, 0.5, 5, 5],
  [0, 0.5, 0.5, 4, 3, 5, 5],
]

const GANA = ['Deva', 'Manushya', 'Rakshasa'] as const
const GANA_EN = ['divine', 'human', 'fierce'] as const
const GANA_OF = (nak: number) => ([0, 4, 6, 7, 12, 14, 16, 21, 26].includes(nak) ? 0 : [1, 3, 5, 10, 11, 19, 20, 24, 25].includes(nak) ? 1 : 2)
/** [girl][boy]. */
const GANA_TABLE = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
]

const NADI = ['Adi', 'Madhya', 'Antya'] as const
const NADI_OF = (nak: number) => [0, 1, 2, 2, 1, 0][nak % 6]

export interface Koota {
  name: string
  max: number
  got: number
  text: string
}

export interface Ashtakoota {
  kootas: Koota[]
  total: number
  /** The 7- or 8-point koota scored nothing. */
  bhakootDosha: boolean
  nadiDosha: boolean
}

interface MoonFacts {
  lon: number
  sign: number
  nak: number
}

const moonOf = (c: VedicChart): MoonFacts => {
  const m = c.grahas.find((x) => x.key === 'Moon')!
  return { lon: m.lon, sign: m.sign, nak: m.nak }
}

/** The eight kootas, read for a boy and a girl as the tradition sets it out. */
export function ashtakoota(boy: MoonFacts, girl: MoonFacts): Ashtakoota {
  const ks: Koota[] = []
  const vb = varnaOf(boy.sign)
  const vg = varnaOf(girl.sign)
  ks.push({ name: 'Varna', max: 1, got: VARNA_RANK[vb] >= VARNA_RANK[vg] ? 1 : 0, text: `${vb} and ${vg}: spiritual outlook` })
  const sb = vashyaOf(boy.lon)
  const sg = vashyaOf(girl.lon)
  ks.push({ name: 'Vashya', max: 2, got: VASHYA_TABLE[sg][sb], text: `${VASHYA[sb]} (${VASHYA_EN[sb]}) and ${VASHYA[sg]} (${VASHYA_EN[sg]}): who draws whom` })
  const t1 = taraOf(girl.nak, boy.nak)
  const t2 = taraOf(boy.nak, girl.nak)
  const bad = (t: number) => TARAS[t].good === false
  ks.push({ name: 'Tara', max: 3, got: (bad(t1) ? 0 : 1.5) + (bad(t2) ? 0 : 1.5), text: `${TARAS[t1].name} and ${TARAS[t2].name}: the luck each star brings the other` })
  const yb = YONI_OF[boy.nak]
  const yg = YONI_OF[girl.nak]
  ks.push({ name: 'Yoni', max: 4, got: YONI_TABLE[yg][yb], text: `${YONI[yb]} and ${YONI[yg]}: physical and instinctive match` })
  const lb = SIGN_LORD[boy.sign]
  const lg = SIGN_LORD[girl.sign]
  ks.push({ name: 'Graha Maitri', max: 5, got: MAITRI_TABLE[MAITRI_ORDER.indexOf(lg)][MAITRI_ORDER.indexOf(lb)], text: `${lb} and ${lg}, the Moon-sign lords: how your minds get on` })
  const gb = GANA_OF(boy.nak)
  const gg = GANA_OF(girl.nak)
  ks.push({ name: 'Gana', max: 6, got: GANA_TABLE[gg][gb], text: `${GANA[gb]} (${GANA_EN[gb]}) and ${GANA[gg]} (${GANA_EN[gg]}): temperament` })
  const n = ((boy.sign - girl.sign + 12) % 12) + 1
  const bhakoot = [2, 12, 5, 9, 6, 8].includes(n) ? 0 : 7
  ks.push({ name: 'Bhakoot', max: 7, got: bhakoot, text: `Moon signs ${n === 1 ? 'the same' : n === 7 ? 'opposite' : `${Math.min(n, 14 - n)} and ${Math.max(n, 14 - n)} from each other`}: family welfare and money` })
  const nb = NADI_OF(boy.nak)
  const ng = NADI_OF(girl.nak)
  ks.push({ name: 'Nadi', max: 8, got: nb === ng ? 0 : 8, text: `${NADI[nb]} and ${NADI[ng]}: health and children` })
  return { kootas: ks, total: ks.reduce((s, k) => s + k.got, 0), bhakootDosha: bhakoot === 0, nadiDosha: nb === ng }
}

/** Drik Panchang's reading of the total, with its stricter scale when Bhakoot fails. */
function gunaTone(k: Ashtakoota): MatchTone {
  const t = k.total
  const tone: MatchTone = k.bhakootDosha ? (t >= 26 ? 'good' : t >= 21 ? 'mixed' : 'hard') : t >= 21 ? 'good' : t >= 17 ? 'mixed' : 'hard'
  return k.nadiDosha && tone === 'good' ? 'mixed' : tone
}

const fmtPts = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

export function vedicMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch | null {
  const ca = vedicFromChart(a.chart)
  const cb = vedicFromChart(b.chart)
  const ga = a.chart.input.gender
  const gb = b.chart.input.gender
  // The tradition reads a bride and a groom; for two men, two women or a business match, the first person takes the groom's side.
  const [boyP, boyC, girlP, girlC] = ga === 'female' && gb === 'male' ? [b, cb, a, ca] : [a, ca, b, cb]
  const k = ashtakoota(moonOf(boyC), moonOf(girlC))
  const points: MatchPoint[] = []
  const mb = moonOf(boyC)
  const mg = moonOf(girlC)
  points.push(note(`Moon stars: ${boyP.name} ${NAKSHATRAS[mb.nak]} in ${RASHI[mb.sign]} (${V_SIGN_EN[mb.sign]}), ${girlP.name} ${NAKSHATRAS[mg.nak]} in ${RASHI[mg.sign]} (${V_SIGN_EN[mg.sign]}).`))
  if (!(ga === 'male' && gb === 'female') && !(ga === 'female' && gb === 'male')) points.push(note(`The kootas are written for a bride and groom; ${boyP.name} is read on the groom's side here.`))
  const kootaPoint = (x: Koota) => {
    const t = `${x.name} ${fmtPts(x.got)} of ${x.max}: ${x.text}.`
    return x.got >= x.max * 0.75 ? good(t, 0) : x.got <= x.max * 0.25 ? hard(t, 0) : note(t)
  }
  let score: number
  let tone: MatchTone
  let headline: string
  if (purpose === 'love') {
    points.push(...k.kootas.map(kootaPoint))
    if (k.nadiDosha) points.push(hard('Nadi dosha: both Moons share one nadi. Tradition treats this seriously, though an astrologer may find it cancelled (for example when both share the same Moon sign and lord).', 8))
    if (k.bhakootDosha) points.push(hard('Bhakoot dosha: the Moon signs sit at a hard distance. It is often cancelled when the two Moon-sign lords are the same or friends.', 7))
    score = Math.round((k.total / 36) * 100)
    tone = gunaTone(k)
    headline = `${fmtPts(k.total)} of 36 gunas: ${k.total >= 31 ? 'excellent' : tone === 'good' ? 'very good' : tone === 'mixed' ? 'middling' : 'below the usual mark'}`
  } else {
    const work = k.kootas.filter((x) => ['Tara', 'Graha Maitri', 'Gana', 'Bhakoot'].includes(x.name))
    points.push(note('Ashtakoota is made for marriage. For a working match, astrologers look mainly at Tara (luck), Graha Maitri (how minds get on), Gana (temperament) and Bhakoot (money together).'))
    points.push(...work.map(kootaPoint))
    const got = work.reduce((s, x) => s + x.got, 0)
    score = Math.round((got / 21) * 100)
    tone = score >= 60 ? 'good' : score <= 40 ? 'hard' : 'mixed'
    headline = `${fmtPts(got)} of 21 on the working kootas`
  }
  // Mangal dosha: matters for marriage; one person with it and the other without is the classic warning.
  const da = kujaDosha(ca).status === 'present'
  const db = kujaDosha(cb).status === 'present'
  if (purpose === 'love') {
    if (da && db) points.push(note('Both have Mangal (Mars) dosha, so tradition says it cancels out between you.'))
    else if (da || db) {
      points.push(hard(`${da ? a.name : b.name} has Mangal (Mars) dosha and ${da ? b.name : a.name} does not: the usual warning before marriage. Many astrologers ask for remedies or look for cancellations.`, 8))
      if (tone === 'good') tone = 'mixed'
    }
  }
  return finish({ art: 'vedic', name: 'Hindu', native: 'गुण मिलान', method: purpose === 'love' ? 'Ashtakoota, the 36-point match of the two Moons, and Mangal dosha' : 'the working kootas of the two Moons', points, purpose, score, tone, headline })
}
