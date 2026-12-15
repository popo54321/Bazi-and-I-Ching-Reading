// Compatibility in the Western arts: synastry (planets of one chart against the other) and numerology.
import { findAspects, SIGN_ELEMENT, type Aspect, type WesternChart } from '../systems/western/western'
import { FAMILY, label, nameNumbers, personalYear, single, type Reduced } from '../systems/numerology/numerology'
import { THEME } from '../systems/numerology/texts'
import { finish, good, hard, list, note, type ArtMatch, type MatchPerson, type MatchPoint, type Purpose } from './types'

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
}
const pairKey = (x: Key, y: Key) => [x, y].sort().join('-')
const HEAVY = new Set<Key>(['Saturn', 'Pluto'])

const WORD: Record<Aspect['name'], string> = {
  Conjunction: 'meets', Opposition: 'faces', Trine: 'flows with', Square: 'squares', Sextile: 'helps', Quincunx: 'is awkward with',
}
const point = (k: Key) => (k === 'Ascendant' ? 'rising sign' : k === 'Midheaven' ? 'Midheaven (career point)' : k)

/** The value of one contact: harmony helps, tension costs, a meeting depends on who meets. */
function contactValue(x: Aspect, w: number, purpose: Purpose): number {
  const tight = 1 - Math.min(x.orb, 10) / 20
  const keys = [x.a, x.b]
  const vm = keys.includes('Venus') && keys.includes('Mars')
  let v: number
  if (x.nature === 'harmony') v = w
  else if (x.nature === 'tension') v = purpose === 'love' && vm ? w * 0.3 : -w * 0.8
  else if (keys.some((k) => HEAVY.has(k))) v = purpose === 'business' && keys.includes('Saturn') ? w * 0.3 : -w * 0.3
  else if (keys.every((k) => k === 'Mars')) v = -w * 0.3
  else v = w * 0.8
  return v * tight
}

function items(c: WesternChart) {
  const out = c.planets.filter((p) => PERSONAL.includes(p.key)).map((p) => ({ key: p.key as Key, lon: p.lon, speed: 0 }))
  if (c.asc) out.push({ key: 'Ascendant', lon: c.asc.lon, speed: 0 })
  if (c.mc) out.push({ key: 'Midheaven', lon: c.mc.lon, speed: 0 })
  return out
}

const COMPLEMENT: Record<string, string> = { Fire: 'Air', Air: 'Fire', Earth: 'Water', Water: 'Earth' }

export function westernMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose): ArtMatch | null {
  if (!a.western || !b.western) return null
  const contacts = findAspects(items(a.western), items(b.western))
    .filter((x) => x.name !== 'Quincunx')
    .map((x) => ({ x, w: PAIR[purpose][pairKey(x.a, x.b)] ?? 0 }))
    .filter((c) => c.w > 0)
    .map((c) => ({ ...c, v: contactValue(c.x, c.w, purpose) }))
    .sort((p, q) => Math.abs(q.v) - Math.abs(p.v))
  const points: MatchPoint[] = []
  for (const { x, v } of contacts.slice(0, 8)) {
    const t = `${a.name}'s ${point(x.a)} ${WORD[x.name]} ${b.name}'s ${point(x.b)} (${x.name.toLowerCase()}, ${x.orb.toFixed(1)}° from exact).`
    const r = Math.round(v * 1.2)
    points.push(v >= 0 ? good(t, r) : hard(t, -r))
  }
  const rest = contacts.slice(8).reduce((s, c) => s + c.v, 0)
  if (contacts.length > 8) points.push({ tone: rest >= 0 ? 'good' : 'hard', text: `${contacts.length - 8} lighter contacts, ${rest >= 0 ? 'mostly easy' : 'mostly tense'} on balance.`, weight: Math.round(rest * 0.6) })
  for (const body of ['Sun', 'Moon'] as const) {
    const ea = SIGN_ELEMENT[a.western.planets.find((p) => p.key === body)!.sign]
    const eb = SIGN_ELEMENT[b.western.planets.find((p) => p.key === body)!.sign]
    if (ea === eb) points.push(good(`Both ${body}s are in ${ea} signs: the same ${body === 'Sun' ? 'drive' : 'emotional needs'}.`, 4))
    else if (COMPLEMENT[ea] === eb) points.push(good(`${body}s in ${ea} and ${eb} signs, elements that feed each other.`, 3))
  }
  if (!contacts.length) points.push(note('Few close contacts between the two charts: the bond depends more on shared aims than on chemistry.'))
  if (!a.timeKnown || !b.timeKnown) points.push(note('Without both birth times the Moon can be a few degrees out and the rising sign is left out.'))
  return finish({ art: 'western', name: 'Western', native: '☉ ☽', method: purpose === 'love' ? 'synastry: Sun, Moon, Venus, Mars and the rising sign across the two charts' : 'synastry: Sun, Mercury, Jupiter, Saturn and the career point across the two charts', points, purpose })
}

// ---------- Numerology ----------

const num = (r: Reduced) => label(r)
const sameFamily = (x: number, y: number) => FAMILY[single(x)].includes(single(y))

function numberPoint(what: string, a: MatchPerson, ra: Reduced, b: MatchPerson, rb: Reduced, w: number): MatchPoint {
  const head = `${what}: ${a.name} ${num(ra)}, ${b.name} ${num(rb)}`
  const x = single(ra.value)
  const y = single(rb.value)
  if (x === y) return good(`${head}. The same number: you see the world alike, and share the same weak spots.`, Math.round(w * 0.8))
  if (sameFamily(x, y)) return good(`${head}. The same number family (${FAMILY[x].join('-')}): a natural fit.`, w)
  return hard(`${head}. Different number families: ${x} is about ${THEME[x]}, ${y} about ${THEME[y]}. You learn from the difference, but it takes give and take.`, Math.round(w * 0.35))
}

export function numerologyMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, today = new Date()): ArtMatch | null {
  if (!a.numerology || !b.numerology) return null
  const points: MatchPoint[] = [numberPoint('Life Path', a, a.numerology.lifePath, b, b.numerology.lifePath, 14), numberPoint('Birthday number', a, a.numerology.birthday, b, b.numerology.birthday, 5)]
  const na = a.names?.birth ? nameNumbers(a.names.birth, a.names.y) : null
  const nb = b.names?.birth ? nameNumbers(b.names.birth, b.names.y) : null
  if (na && nb) {
    points.push(numberPoint('Expression (from the full name)', a, na.expression, b, nb.expression, 6))
    if (purpose === 'love') points.push(numberPoint('Soul Urge (what the heart wants)', a, na.soul, b, nb.soul, 8))
  } else points.push(note(`To compare name numbers too, add the full birth name of ${list([!na ? a.name : '', !nb ? b.name : ''].filter(Boolean))} on the Numerology page.`))
  const y = today.getFullYear()
  const pa = personalYear(a.birth, y)
  const pb = personalYear(b.birth, y)
  if (pa.value === pb.value) points.push(good(`Both are in Personal Year ${pa.value} in ${y}, a year of ${THEME[pa.value]}: you are in step.`, purpose === 'business' ? 5 : 3))
  else points.push(note(`In ${y}, ${a.name} is in Personal Year ${pa.value} (${THEME[pa.value]}) and ${b.name} in ${pb.value} (${THEME[pb.value]}).`))
  return finish({ art: 'numerology', name: 'Numerology', native: '1–9', method: 'Life Path and birthday numbers, name numbers where saved, and this year’s Personal Years', points, purpose })
}
