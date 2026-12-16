// Compatibility in the Thai and Hindu arts: Thai birth-day planets and ทักษา, and the Vedic
// Ashtakoota (Guna Milan, 36 points) with the Mangal dosha check.
import { thaiChart, S } from '../systems/thai/thai'
import { vedicFromChart } from '../systems/vedic/reading'
import { kujaDosha } from '../systems/vedic/yogas'
import { SIGN_LORD, type Graha, type VedicChart } from '../systems/vedic/vedic'
import { TARAS, taraOf } from '../systems/vedic/panchang'
import { pick, type Lang } from '../i18n/lang'
import { MATCH_WORDS, VARNA, type KootaId, type MatchWords, type SignKind, type TaksaPlace } from './words'
import { MATCH_PLAIN, type MatchPlainWords } from './plainView'
import { finish, good, hard, note, say, type ArtMatch, type MatchPerson, type MatchPoint, type MatchTone, type Purpose, type Topic, bondOf } from './types'

// ---------- Thai ----------

const PLACE: Record<TaksaPlace, Record<Purpose, number>> = {
  บริวาร: { love: 4, business: 4, coworker: 6, friend: 6, parent: 8, siblings: 8 },
  อายุ: { love: 4, business: 3, coworker: 3, friend: 4, parent: 6, siblings: 5 },
  เดช: { love: 5, business: 7, coworker: 7, friend: 4, parent: 4, siblings: 4 },
  ศรี: { love: 10, business: 8, coworker: 7, friend: 8, parent: 8, siblings: 8 },
  มูละ: { love: 5, business: 6, coworker: 5, friend: 4, parent: 7, siblings: 6 },
  อุตสาหะ: { love: 3, business: 8, coworker: 9, friend: 4, parent: 3, siblings: 4 },
  มนตรี: { love: 10, business: 10, coworker: 10, friend: 10, parent: 10, siblings: 10 },
  กาลกิณี: { love: -15, business: -15, coworker: -15, friend: -15, parent: -15, siblings: -15 },
}
const PAIR_WEIGHT = { mit: 15, sompon: 10, thatu: 5, sattru: -12 } as const

/** Thai sign relation, counted inclusively as Thai astrologers count. */
function signPoint(label: string, a: MatchPerson, sa: number, b: MatchPerson, sb: number, w: MatchWords, p: MatchPlainWords, rising: boolean): MatchPoint {
  const kind = S.aspect(sa, sb)
  const n = S.signCount(sa, sb)
  const head = w.signHead(label, a.name, sa, b.name, sb)
  const k: SignKind = kind === 'kum' || kind === 'trikon' || kind === 'yok' || kind === 'leng' ? kind : n === 6 || n === 8 ? 'hard' : 'next'
  const text = w.sign[k](head)
  const pt = k === 'kum' ? good(text, 4) : k === 'trikon' ? good(text, 8) : k === 'yok' ? good(text, 5) : k === 'leng' ? note(text) : k === 'hard' ? hard(text, 6, 'pace') : hard(text, 3, 'pace')
  return say(pt, p.signLine(rising ? p.signWhere.rising : p.signWhere.moon, p.sign[k]), p.signTerm(rising, sa, sb, k))
}

export function thaiMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch | null {
  const words = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const ta = thaiChart(a.chart)
  const tb = thaiChart(b.chart)
  const pa = ta.weekday.planet
  const pb = tb.weekday.planet
  const points: MatchPoint[] = []
  const head = words.bornOn(pa, pb)
  if (pa === pb) points.push(say(good(words.sameDay(head), 5), pw.sameDay(pa), pw.bornTerm(pa, pb)))
  for (const k of S.planetPair(pa, pb)) {
    const w = PAIR_WEIGHT[k]
    const t = words.pairLine(head, S.PAIR_TH[k], words.pair[k])
    points.push(say(w > 0 ? good(t, w) : hard(t, -w, 'temper'), pw.pair[k], pw.pairTerm(k, pa, pb)))
  }
  for (const [me, mine, other, theirs] of [[a, pa, b, pb], [b, pb, a, pa]] as const) {
    if (mine === theirs) continue
    const place = S.taksaPlace(mine, theirs)
    const w = PLACE[place][purpose]
    const t = words.taksa(me.name, other.name, place)
    points.push(say(w > 0 ? good(t, w) : hard(t, -w, 'luck'), pw.taksa[place](me.name, other.name), pw.taksaTerm(me.name, other.name, place)))
  }
  if (ta.lagna && tb.lagna) points.push(signPoint(words.risingSigns, a, ta.lagna.sign, b, tb.lagna.sign, words, pw, true))
  else {
    const ma = ta.planets.find((p) => p.key === 'moon')!.sign
    const mb = tb.planets.find((p) => p.key === 'moon')!.sign
    points.push(signPoint(words.moonSigns, a, ma, b, mb, words, pw, false))
  }
  return finish({ art: 'thai', name: words.artName.thai, native: 'ดวงคู่', method: words.method.thai, points, purpose }, words)
}

// ---------- Vedic Ashtakoota ----------
// Tables follow the North Indian practice as coded in the open-source PyJHora (after saravali.de)
// and Drik Panchang's koota pages; Tara uses the classic count (3rd, 5th and 7th stars are bad).

const VARNA_RANK: Record<(typeof VARNA)[number], number> = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 }
const varnaOf = (sign: number) => sign % 4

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

const GANA_OF = (nak: number) => ([0, 4, 6, 7, 12, 14, 16, 21, 26].includes(nak) ? 0 : [1, 3, 5, 10, 11, 19, 20, 24, 25].includes(nak) ? 1 : 2)
/** [girl][boy]. */
const GANA_TABLE = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
]

const NADI_OF = (nak: number) => [0, 1, 2, 2, 1, 0][nak % 6]

export interface Koota {
  /** The koota's own name, which the rules and the English use; Thai shows it through the word set. */
  name: KootaId
  max: number
  got: number
  text: string
  /** The koota's own words, short, for the grey note after the plain words. */
  detail: string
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
export function ashtakoota(boy: MoonFacts, girl: MoonFacts, lang: Lang = 'en'): Ashtakoota {
  const w = pick(MATCH_WORDS, lang)
  const d = pick(MATCH_PLAIN, lang).kootaDetail
  const ks: Koota[] = []
  const vb = varnaOf(boy.sign)
  const vg = varnaOf(girl.sign)
  ks.push({ name: 'Varna', max: 1, got: VARNA_RANK[VARNA[vb]] >= VARNA_RANK[VARNA[vg]] ? 1 : 0, text: w.varna(vb, vg), detail: d.varna(vb, vg) })
  const sb = vashyaOf(boy.lon)
  const sg = vashyaOf(girl.lon)
  ks.push({ name: 'Vashya', max: 2, got: VASHYA_TABLE[sg][sb], text: w.vashya(sb, sg), detail: d.vashya(sb, sg) })
  const t1 = taraOf(girl.nak, boy.nak)
  const t2 = taraOf(boy.nak, girl.nak)
  const bad = (t: number) => TARAS[t].good === false
  ks.push({ name: 'Tara', max: 3, got: (bad(t1) ? 0 : 1.5) + (bad(t2) ? 0 : 1.5), text: w.tara(t1, t2), detail: d.tara(t1, t2) })
  const yb = YONI_OF[boy.nak]
  const yg = YONI_OF[girl.nak]
  ks.push({ name: 'Yoni', max: 4, got: YONI_TABLE[yg][yb], text: w.yoni(yb, yg), detail: d.yoni(yb, yg) })
  const lb = SIGN_LORD[boy.sign]
  const lg = SIGN_LORD[girl.sign]
  ks.push({ name: 'Graha Maitri', max: 5, got: MAITRI_TABLE[MAITRI_ORDER.indexOf(lg)][MAITRI_ORDER.indexOf(lb)], text: w.maitri(lb, lg), detail: d.maitri(lb, lg) })
  const gb = GANA_OF(boy.nak)
  const gg = GANA_OF(girl.nak)
  ks.push({ name: 'Gana', max: 6, got: GANA_TABLE[gg][gb], text: w.gana(gb, gg), detail: d.gana(gb, gg) })
  const n = ((boy.sign - girl.sign + 12) % 12) + 1
  const bhakoot = [2, 12, 5, 9, 6, 8].includes(n) ? 0 : 7
  ks.push({ name: 'Bhakoot', max: 7, got: bhakoot, text: w.bhakoot(n), detail: d.bhakoot(n) })
  const nb = NADI_OF(boy.nak)
  const ng = NADI_OF(girl.nak)
  ks.push({ name: 'Nadi', max: 8, got: nb === ng ? 0 : 8, text: w.nadi(nb, ng), detail: d.nadi(nb, ng) })
  return { kootas: ks, total: ks.reduce((s, k) => s + k.got, 0), bhakootDosha: bhakoot === 0, nadiDosha: nb === ng }
}

/** Drik Panchang's reading of the total, with its stricter scale when Bhakoot fails. */
function gunaTone(k: Ashtakoota): MatchTone {
  const t = k.total
  const tone: MatchTone = k.bhakootDosha ? (t >= 26 ? 'good' : t >= 21 ? 'mixed' : 'hard') : t >= 21 ? 'good' : t >= 17 ? 'mixed' : 'hard'
  return k.nadiDosha && tone === 'good' ? 'mixed' : tone
}

/** What a low score in each koota is about. */
const KOOTA_TOPIC: Record<string, Topic> = { Varna: 'pressure', Vashya: 'pressure', Tara: 'luck', Yoni: 'feelings', 'Graha Maitri': 'talk', Gana: 'temper', Bhakoot: 'money', Nadi: 'health' }

const fmtPts = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1))

export function vedicMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch | null {
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const ca = vedicFromChart(a.chart)
  const cb = vedicFromChart(b.chart)
  const ga = a.chart.input.gender
  const gb = b.chart.input.gender
  // The tradition reads a bride and a groom; for two men, two women or any bond but a couple, the first person takes the groom's side.
  const [boyP, boyC, girlP, girlC] = ga === 'female' && gb === 'male' ? [b, cb, a, ca] : [a, ca, b, cb]
  const k = ashtakoota(moonOf(boyC), moonOf(girlC), lang)
  const points: MatchPoint[] = []
  const mb = moonOf(boyC)
  const mg = moonOf(girlC)
  const stars = w.moonStars(boyP.name, mb.nak, mb.sign, girlP.name, mg.nak, mg.sign)
  points.push(say(note(stars), pw.moonStars, stars))
  if (!(ga === 'male' && gb === 'female') && !(ga === 'female' && gb === 'male')) {
    const side = w.groomSide(boyP.name)
    points.push(say(note(side), pw.groomSide(boyP.name)))
  }
  const kootaPoint = (x: Koota) => {
    const got = fmtPts(x.got)
    const t = w.kootaLine(w.kootaName(x.name), got, x.max, x.text)
    const pt = x.got >= x.max * 0.75 ? good(t, 0) : x.got <= x.max * 0.25 ? hard(t, 0, KOOTA_TOPIC[x.name]) : note(t)
    return say(pt, pw.kootaLine(pw.koota[x.name], x.got, x.max, got), pw.kootaTerm(w.kootaName(x.name), got, x.max, x.detail))
  }
  let score: number
  let tone: MatchTone
  let headline: string
  if (purpose === 'love') {
    points.push(...k.kootas.map(kootaPoint))
    if (k.nadiDosha) points.push(say(hard(w.nadiDosha, 8, 'health'), pw.nadiDosha, pw.doshaTerm.nadi))
    if (k.bhakootDosha) points.push(say(hard(w.bhakootDosha, 7, 'money'), pw.bhakootDosha, pw.doshaTerm.bhakoot))
    score = Math.round((k.total / 36) * 100)
    tone = gunaTone(k)
    headline = w.gunaHead(fmtPts(k.total), k.total >= 31 ? 'excellent' : tone)
  } else {
    const workKootas = k.kootas.filter((x) => ['Tara', 'Graha Maitri', 'Gana', 'Bhakoot'].includes(x.name))
    const work = bondOf(purpose) === 'work'
    points.push(say(note(work ? w.workNote : w.kinNote), pw.fourChecks(work), pw.fourChecksTerm))
    points.push(...workKootas.map(kootaPoint))
    const got = workKootas.reduce((s, x) => s + x.got, 0)
    score = Math.round((got / 21) * 100)
    tone = score >= 60 ? 'good' : score <= 40 ? 'hard' : 'mixed'
    headline = bondOf(purpose) === 'work' ? w.workHead(fmtPts(got)) : w.kinHead(fmtPts(got))
  }
  // Mangal dosha: matters for marriage; one person with it and the other without is the classic warning.
  const da = kujaDosha(ca).status === 'present'
  const db = kujaDosha(cb).status === 'present'
  if (purpose === 'love') {
    if (da && db) points.push(say(note(w.mangalBoth), pw.mangalBoth, pw.doshaTerm.mangal))
    else if (da || db) {
      const [has, not] = da ? [a.name, b.name] : [b.name, a.name]
      points.push(say(hard(w.mangalOne(has, not), 8, 'temper'), pw.mangalOne(has, not), pw.doshaTerm.mangal))
      if (tone === 'good') tone = 'mixed'
    }
  }
  return finish({ art: 'vedic', name: w.artName.vedic, native: 'गुण मिलान', method: purpose === 'love' ? w.method.vedic : bondOf(purpose) === 'work' ? w.method.vedicWork : w.method.vedicKin, points, purpose, score, tone, headline }, w)
}
