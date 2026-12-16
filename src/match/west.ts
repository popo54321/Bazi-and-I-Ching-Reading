// Compatibility in the Western arts: synastry (planets of one chart against the other) and numerology.
import { findAspects, SIGN_ELEMENT, type Aspect, type WesternChart } from '../systems/western/western'
import { FAMILY, label, nameNumbers, personalYear, single, type Reduced } from '../systems/numerology/numerology'
import { pick, type Lang } from '../i18n/lang'
import { MATCH_WORDS, type MatchWords } from './words'
import { MATCH_PLAIN, type MatchPlainWords } from './plainView'
import { finish, good, hard, note, say, type ArtMatch, type MatchPerson, type MatchPoint, type Purpose, type Topic, bondOf } from './types'

// ---------- Western synastry ----------

type Key = Aspect['a']
const PERSONAL = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']

/** How much a contact between two points matters, for each purpose. Order of the pair does not matter. */
const PAIR: Record<Purpose, Record<string, number>> = {
  love: {
    'Moon-Sun': 10, 'Mars-Venus': 10, 'Moon-Venus': 7, 'Moon-Moon': 6, 'Sun-Venus': 6, 'Sun-Sun': 5, 'Venus-Venus': 5,
    'Ascendant-Sun': 6, 'Ascendant-Moon': 6, 'Ascendant-Venus': 6, 'Mercury-Mercury': 4, 'Mars-Mars': 4, 'Mars-Moon': 4, 'Mars-Sun': 4,
    'Jupiter-Sun': 5, 'Jupiter-Moon': 5, 'Jupiter-Venus': 5, 'Saturn-Sun': 6, 'Moon-Saturn': 6, 'Saturn-Venus': 6, 'Mercury-Moon': 3,
    'Pluto-Venus': 3, 'Neptune-Venus': 3, 'Uranus-Venus': 3, 'Moon-Pluto': 3,
  },
  business: {
    'Mercury-Mercury': 8, 'Sun-Sun': 6, 'Moon-Sun': 6, 'Mercury-Sun': 5, 'Mercury-Moon': 4, 'Jupiter-Sun': 7, 'Jupiter-Mercury': 6,
    'Jupiter-Midheaven': 7, 'Midheaven-Sun': 6, 'Saturn-Sun': 6, 'Mercury-Saturn': 6, 'Midheaven-Saturn': 5, 'Mars-Mars': 5,
    'Mars-Sun': 4, 'Jupiter-Venus': 4, 'Jupiter-Moon': 4, 'Mars-Saturn': 4, 'Mars-Mercury': 4,
  },
  coworker: {
    'Mercury-Mercury': 8, 'Sun-Sun': 5, 'Moon-Sun': 6, 'Mercury-Sun': 5, 'Mercury-Moon': 5, 'Jupiter-Sun': 6, 'Jupiter-Mercury': 6,
    'Jupiter-Midheaven': 6, 'Midheaven-Sun': 6, 'Saturn-Sun': 6, 'Mercury-Saturn': 6, 'Midheaven-Saturn': 5, 'Mars-Mars': 4,
    'Mars-Sun': 4, 'Mars-Saturn': 4, 'Mars-Mercury': 4, 'Moon-Moon': 3,
  },
  friend: {
    'Moon-Sun': 8, 'Mercury-Mercury': 7, 'Sun-Sun': 6, 'Moon-Moon': 6, 'Sun-Venus': 6, 'Jupiter-Sun': 6, 'Moon-Venus': 5,
    'Jupiter-Moon': 5, 'Ascendant-Sun': 5, 'Ascendant-Moon': 5, 'Mercury-Moon': 4, 'Mercury-Sun': 4, 'Venus-Venus': 4,
    'Jupiter-Venus': 4, 'Saturn-Sun': 4, 'Moon-Saturn': 4, 'Mars-Mars': 3,
  },
  parent: {
    'Moon-Sun': 8, 'Moon-Moon': 8, 'Saturn-Sun': 7, 'Moon-Saturn': 7, 'Jupiter-Sun': 6, 'Jupiter-Moon': 6, 'Sun-Sun': 5,
    'Ascendant-Moon': 5, 'Ascendant-Sun': 5, 'Mercury-Mercury': 4, 'Mars-Sun': 4, 'Mars-Moon': 4, 'Moon-Venus': 4,
  },
  siblings: {
    'Mercury-Mercury': 8, 'Moon-Sun': 7, 'Sun-Sun': 6, 'Moon-Moon': 6, 'Mercury-Moon': 5, 'Mercury-Sun': 5, 'Mars-Mars': 5,
    'Mars-Sun': 4, 'Jupiter-Sun': 4, 'Venus-Venus': 4, 'Moon-Saturn': 4, 'Saturn-Sun': 4,
  },
}
/** Bonds where Saturn meeting the other's planets is duty and backing rather than a weight. */
const SATURN_HELPS = new Set<Purpose>(['business', 'coworker', 'parent'])
const pairKey = (x: Key, y: Key) => [x, y].sort().join('-')
const HEAVY = new Set<Key>(['Saturn', 'Pluto'])


/** The value of one contact: harmony helps, tension costs, a meeting depends on who meets. */
function contactValue(x: Aspect, w: number, purpose: Purpose): number {
  const tight = 1 - Math.min(x.orb, 10) / 20
  const keys = [x.a, x.b]
  const vm = keys.includes('Venus') && keys.includes('Mars')
  let v: number
  if (x.nature === 'harmony') v = w
  else if (x.nature === 'tension') v = purpose === 'love' && vm ? w * 0.3 : -w * 0.8
  else if (keys.some((k) => HEAVY.has(k))) v = SATURN_HELPS.has(purpose) && keys.includes('Saturn') ? w * 0.3 : -w * 0.3
  else if (keys.every((k) => k === 'Mars')) v = -w * 0.3
  else v = w * 0.8
  return v * tight
}

/** What a straining contact is about, from the planets that meet. */
function contactTopic(x: Aspect): Topic {
  const k = [x.a, x.b]
  if (k.includes('Mercury')) return 'talk'
  if (k.includes('Saturn') || k.includes('Pluto')) return 'pressure'
  if (k.includes('Mars')) return 'temper'
  if (k.includes('Moon') || k.includes('Venus')) return 'feelings'
  return 'pace'
}

function items(c: WesternChart) {
  const out = c.planets.filter((p) => PERSONAL.includes(p.key)).map((p) => ({ key: p.key as Key, lon: p.lon, speed: 0 }))
  if (c.asc) out.push({ key: 'Ascendant', lon: c.asc.lon, speed: 0 })
  if (c.mc) out.push({ key: 'Midheaven', lon: c.mc.lon, speed: 0 })
  return out
}

const COMPLEMENT: Record<string, string> = { Fire: 'Air', Air: 'Fire', Earth: 'Water', Water: 'Earth' }

export function westernMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, lang: Lang = 'en'): ArtMatch | null {
  if (!a.western || !b.western) return null
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const contacts = findAspects(items(a.western), items(b.western))
    .filter((x) => x.name !== 'Quincunx')
    .map((x) => ({ x, w: PAIR[purpose][pairKey(x.a, x.b)] ?? 0 }))
    .filter((c) => c.w > 0)
    .map((c) => ({ ...c, v: contactValue(c.x, c.w, purpose) }))
    .sort((p, q) => Math.abs(q.v) - Math.abs(p.v))
  const points: MatchPoint[] = []
  for (const { x, v } of contacts.slice(0, 8)) {
    const orb = x.orb.toFixed(1)
    const t = w.contact(a.name, w.point(x.a), w.aspectVerb[x.name], b.name, w.point(x.b), w.aspectName(x.name), orb)
    const r = Math.round(v * 1.2)
    const plain = pw.contact(a.name, pw.point[x.a], pw.verb[x.name], b.name, pw.point[x.b])
    points.push(say(v >= 0 ? good(t, r) : hard(t, -r, contactTopic(x)), plain, pw.contactTerm(w.point(x.a), w.aspectName(x.name), w.point(x.b), orb)))
  }
  const rest = contacts.slice(8).reduce((s, c) => s + c.v, 0)
  if (contacts.length > 8)
    points.push(say({ tone: rest >= 0 ? 'good' : 'hard', text: w.lighter(contacts.length - 8, rest >= 0), weight: Math.round(rest * 0.6) }, pw.lighter(contacts.length - 8, rest >= 0), pw.lighterTerm))
  for (const body of ['Sun', 'Moon'] as const) {
    const ea = SIGN_ELEMENT[a.western.planets.find((p) => p.key === body)!.sign]
    const eb = SIGN_ELEMENT[b.western.planets.find((p) => p.key === body)!.sign]
    if (ea === eb) points.push(say(good(w.sameElement(body, ea), 4), pw.sameElement[body], pw.elementTerm(body, ea)))
    else if (COMPLEMENT[ea] === eb) points.push(say(good(w.complement(body, ea, eb), 3), pw.complement[body], pw.elementTerm(body, ea, eb)))
  }
  if (!contacts.length) points.push(say(note(w.fewContacts), w.fewContacts))
  if (!a.timeKnown || !b.timeKnown) points.push(say(note(w.noTimes), pw.noTimes))
  return finish({ art: 'western', name: w.artName.western, native: '☉ ☽', method: purpose === 'love' ? w.method.western : bondOf(purpose) === 'work' ? w.method.westernWork : w.method.westernKin, points, purpose }, w)
}

// ---------- Numerology ----------

const num = (r: Reduced) => label(r)
const sameFamily = (x: number, y: number) => FAMILY[single(x)].includes(single(y))

function numberPoint(what: string, a: MatchPerson, ra: Reduced, b: MatchPerson, rb: Reduced, w: number, words: MatchWords, p: MatchPlainWords, label: string): MatchPoint {
  const head = words.numberHead(what, a.name, num(ra), b.name, num(rb))
  const x = single(ra.value)
  const y = single(rb.value)
  if (x === y) return say(good(words.sameNumber(head), Math.round(w * 0.8)), p.sameNumber(label), p.numberTerm(what, num(ra), num(rb)))
  const fam = FAMILY[x].join('-')
  if (sameFamily(x, y)) return say(good(words.sameFamily(head, fam), w), p.sameFamily(label), p.numberTerm(what, num(ra), num(rb), fam))
  return say(hard(words.diffFamily(head, x, y), Math.round(w * 0.35), 'pace'), p.diffFamily(label, a.name, x, b.name, y), p.numberTerm(what, num(ra), num(rb)))
}

export function numerologyMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, today = new Date(), lang: Lang = 'en'): ArtMatch | null {
  if (!a.numerology || !b.numerology) return null
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const L = w.numberLabel
  const P = pw.numberLabel
  const points: MatchPoint[] = [
    numberPoint(L.lifePath, a, a.numerology.lifePath, b, b.numerology.lifePath, 14, w, pw, P.lifePath),
    numberPoint(L.birthday, a, a.numerology.birthday, b, b.numerology.birthday, 5, w, pw, P.birthday),
  ]
  const na = a.names?.birth ? nameNumbers(a.names.birth, a.names.y) : null
  const nb = b.names?.birth ? nameNumbers(b.names.birth, b.names.y) : null
  if (na && nb) {
    points.push(numberPoint(L.expression, a, na.expression, b, nb.expression, 6, w, pw, P.expression))
    if (bondOf(purpose) !== 'work') points.push(numberPoint(L.soul, a, na.soul, b, nb.soul, 8, w, pw, P.soul))
  } else {
    const add = w.addNames([!na ? a.name : '', !nb ? b.name : ''].filter(Boolean))
    points.push(say(note(add), add))
  }
  const y = today.getFullYear()
  const pa = personalYear(a.birth, y)
  const pb = personalYear(b.birth, y)
  if (pa.value === pb.value) points.push(say(good(w.sameYear(pa.value, y), bondOf(purpose) === 'work' ? 5 : 3), pw.sameYear(pa.value), pw.phaseTerm(y, pa.value)))
  else points.push(say(note(w.yearNote(y, a.name, pa.value, b.name, pb.value)), pw.yearNote(a.name, pa.value, b.name, pb.value), pw.phaseTerm(y, pa.value, pb.value)))
  return finish({ art: 'numerology', name: w.artName.numerology, native: '1–9', method: w.method.numerology, points, purpose }, w)
}
