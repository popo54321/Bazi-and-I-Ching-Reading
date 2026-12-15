// Yogas (planetary combinations), doshas and Sade Sati, by the Parashari rules
// most Indian astrologers use today. A yoga is listed only when its conditions
// are fully met; doshas are always reported with their status.
import {
  EXALT,
  SEVEN,
  SIGN_LORD,
  aspects,
  g,
  housesRuled,
  houseFrom,
  lordOfHouse,
  siderealLon,
  type Graha,
  type VedicChart,
} from './vedic'

export interface Yoga {
  id: string
  name: string
  /** Sanskrit name with a plain gloss. */
  gloss: string
  /** Who forms it, in plain words. */
  formedBy: string
  /** Notes on strength or cancellation. */
  notes: string[]
  kind: 'raja' | 'dhana' | 'mahapurusha' | 'lunar' | 'solar' | 'cancellation'
  strong: boolean
}

const KENDRA = [1, 4, 7, 10]
const TRIKONA = [1, 5, 9]
const DUSTHANA = [6, 8, 12]
const ord = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

/** How two grahas are linked: same sign, mutual aspect, or exchange of signs (parivartana). */
export function linkOf(c: VedicChart, a: Graha, b: Graha): string | null {
  const A = g(c, a)
  const B = g(c, b)
  if (A.sign === B.sign) return 'together in one sign'
  if (SIGN_LORD[A.sign] === b && SIGN_LORD[B.sign] === a) return 'exchanging signs (parivartana)'
  if (aspects(a, A.sign, B.sign) && aspects(b, B.sign, A.sign)) return 'in mutual aspect'
  return null
}

function weakNotes(c: VedicChart, p: Graha): string[] {
  const x = g(c, p)
  const out: string[] = []
  if (x.dignity === 'debilitated') out.push(`${p} is debilitated`)
  if (x.combust) out.push(`${p} is combust (too close to the Sun)`)
  if (DUSTHANA.includes(x.house)) out.push(`${p} sits in the ${ord(x.house)} house, a house of struggle`)
  const bad = housesRuled(c, p).filter((h) => DUSTHANA.includes(h))
  if (bad.length && p !== lordOfHouse(c, 1)) out.push(`${p} also rules the ${list(bad.map(ord))}`)
  return out
}

const MAHAPURUSHA: Partial<Record<Graha, [string, string]>> = {
  Mars: ['Ruchaka', 'courage, drive and command'],
  Mercury: ['Bhadra', 'intellect, speech and skill in trade'],
  Jupiter: ['Hamsa', 'wisdom, ethics and respect'],
  Venus: ['Malavya', 'grace, comfort and artistic taste'],
  Saturn: ['Sasa', 'authority, endurance and leadership of many'],
}

export function findYogas(c: VedicChart): Yoga[] {
  const out: Yoga[] = []
  const moon = g(c, 'Moon')
  const fromMoon = (p: Graha) => houseFrom(moon.sign, g(c, p).sign)

  // Gajakesari: Jupiter in a kendra from the Moon.
  if (KENDRA.includes(fromMoon('Jupiter'))) {
    const j = g(c, 'Jupiter')
    const notes = [`Jupiter is in the ${ord(fromMoon('Jupiter'))} sign from the Moon.`]
    const weak = j.dignity === 'debilitated' || j.combust || j.dignity === 'enemy' || j.dignity === 'great enemy'
    if (weak) notes.push('Jupiter is weak (debilitated, combust or in an enemy sign), so the classics say the yoga gives less.')
    out.push({ id: 'gajakesari', name: 'Gajakesari yoga', gloss: 'the elephant and the lion', formedBy: 'Jupiter in a kendra (1st, 4th, 7th or 10th) from the Moon', notes, kind: 'lunar', strong: !weak })
  }

  // Budhaditya: Sun and Mercury in the same sign.
  const me = g(c, 'Mercury')
  if (me.sign === g(c, 'Sun').sign) {
    out.push({
      id: 'budhaditya',
      name: 'Budhaditya yoga',
      gloss: 'Mercury with the Sun',
      formedBy: `the Sun and Mercury together in ${c.lagnaKnown ? `the ${ord(me.house)} house` : 'one sign'}`,
      notes: me.combust ? [`Mercury is ${me.sunDistance.toFixed(0)}° from the Sun, inside its combustion orb, so this common yoga works quietly; it is fullest when Mercury is further away.`] : [`Mercury is ${me.sunDistance.toFixed(0)}° from the Sun, clear of combustion, so the yoga is effective.`],
      kind: 'solar',
      strong: !me.combust,
    })
  }

  // Pancha Mahapurusha: Mars, Mercury, Jupiter, Venus or Saturn in own sign or exaltation, in a kendra from the lagna.
  if (c.lagnaKnown) {
    for (const p of ['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as Graha[]) {
      const x = g(c, p)
      const dignified = x.dignity === 'exalted' || x.dignity === 'own sign' || x.dignity === 'moolatrikona'
      if (dignified && KENDRA.includes(x.house)) {
        const [nm, gift] = MAHAPURUSHA[p]!
        const notes = [`${p} is ${x.dignity} in the ${ord(x.house)} house.`]
        if (x.combust) notes.push(`${p} is combust, which the texts say dims the yoga.`)
        out.push({ id: `mahapurusha-${p}`, name: `${nm} yoga`, gloss: `one of the five great-person yogas (Pancha Mahapurusha), for ${gift}`, formedBy: `${p} in its own or exaltation sign in a kendra`, notes, kind: 'mahapurusha', strong: !x.combust })
      }
    }
  }

  // Raja yogas: a kendra lord linked with a trikona lord, and yogakarakas.
  if (c.lagnaKnown) {
    const seen = new Set<string>()
    for (const p of SEVEN) {
      const ruled = housesRuled(c, p)
      const k = ruled.filter((h) => [4, 7, 10].includes(h))
      const t = ruled.filter((h) => [5, 9].includes(h))
      if (k.length && t.length) {
        out.push({
          id: `yogakaraka-${p}`,
          name: 'Yogakaraka',
          gloss: 'a single planet that rules both a kendra and a trikona, the best planet for this lagna',
          formedBy: `${p}, lord of the ${list([...k, ...t].sort((a, b) => a - b).map(ord))} houses`,
          notes: weakNotes(c, p).length ? [`Its results are reduced because ${list(weakNotes(c, p))}.`] : [`${p} is well placed in the ${ord(g(c, p).house)} house, so it can deliver, above all in its dasha.`],
          kind: 'raja',
          strong: weakNotes(c, p).length === 0,
        })
      }
    }
    for (const kh of KENDRA) {
      for (const th of TRIKONA) {
        if (kh === th) continue
        const a = lordOfHouse(c, kh)
        const b = lordOfHouse(c, th)
        if (a === b) continue
        const key = [a, b].sort().join('-')
        if (seen.has(key)) continue
        const link = linkOf(c, a, b)
        if (!link) continue
        seen.add(key)
        const roles = (p: Graha) => housesRuled(c, p).filter((h) => KENDRA.includes(h) || TRIKONA.includes(h)).map(ord)
        const weak = [...weakNotes(c, a), ...weakNotes(c, b)]
        out.push({
          id: `raja-${key}`,
          name: 'Raja yoga',
          gloss: 'a royal combination: a lord of action (kendra) joined to a lord of fortune (trikona)',
          formedBy: `${a} (lord of the ${list(roles(a))}) and ${b} (lord of the ${list(roles(b))}), ${link}`,
          notes: weak.length ? [`Its strength is mixed because ${list(weak)}.`] : ['Both planets are free of the main weaknesses, so the yoga is strong, above all in their dashas.'],
          kind: 'raja',
          strong: weak.length === 0,
        })
      }
    }

    // Dhana yogas: lords of the money houses (2nd, 11th) linked with each other or with the lords of 1st, 5th and 9th.
    const dseen = new Set<string>()
    for (const mh of [2, 11]) {
      for (const oh of [1, 2, 5, 9, 11]) {
        if (mh === oh) continue
        const a = lordOfHouse(c, mh)
        const b = lordOfHouse(c, oh)
        if (a === b) continue
        const key = [a, b].sort().join('-')
        if (dseen.has(key)) continue
        const link = linkOf(c, a, b)
        if (!link) continue
        dseen.add(key)
        const roles = (p: Graha) => housesRuled(c, p).filter((h) => [1, 2, 5, 9, 11].includes(h)).map(ord)
        const weak = [...weakNotes(c, a), ...weakNotes(c, b)].filter((w) => !w.includes('also rules'))
        out.push({
          id: `dhana-${key}`,
          name: 'Dhana yoga',
          gloss: 'a wealth combination: the lords of income and savings joined to lords of fortune',
          formedBy: `${a} (lord of the ${list(roles(a))}) and ${b} (lord of the ${list(roles(b))}), ${link}`,
          notes: weak.length ? [`Weaker because ${list(weak)}.`] : ['Both planets are reasonably strong.'],
          kind: 'dhana',
          strong: weak.length === 0,
        })
      }
    }
  }

  // Neecha Bhanga: cancellation of a debilitation.
  for (const p of SEVEN) {
    const x = g(c, p)
    if (x.dignity !== 'debilitated') continue
    const s = x.sign
    const dispositor = SIGN_LORD[s]
    const exaltedHere = (SEVEN.find((q) => EXALT[q]?.sign === s) ?? null) as Graha | null
    const exaltLord = SIGN_LORD[EXALT[p]!.sign]
    const inKendra = (q: Graha) => {
      const qs = g(c, q).sign
      const fromLagna = c.lagnaKnown && KENDRA.includes(houseFrom(c.lagna.sign, qs))
      const fromMoon = KENDRA.includes(houseFrom(moon.sign, qs))
      return fromLagna ? 'a kendra from the lagna' : fromMoon ? 'a kendra from the Moon' : null
    }
    const rules: string[] = []
    if (dispositor !== p && inKendra(dispositor)) rules.push(`${dispositor}, lord of the sign it falls in, is in ${inKendra(dispositor)}`)
    if (exaltedHere && exaltedHere !== p && inKendra(exaltedHere)) rules.push(`${exaltedHere}, which is exalted in that sign, is in ${inKendra(exaltedHere)}`)
    if (exaltLord !== p && exaltLord !== dispositor && inKendra(exaltLord)) rules.push(`${exaltLord}, lord of ${p}'s exaltation sign, is in ${inKendra(exaltLord)}`)
    if (dispositor !== p && (g(c, dispositor).sign === s || aspects(dispositor, g(c, dispositor).sign, s))) rules.push(`${dispositor} joins or aspects it`)
    if (dispositor !== p && SIGN_LORD[g(c, dispositor).sign] === p) rules.push(`${p} and ${dispositor} exchange signs`)
    if (x.d9 === EXALT[p]!.sign) rules.push(`${p} is exalted in the navamsa`)
    if (rules.length) {
      out.push({
        id: `neecha-${p}`,
        name: 'Neecha Bhanga',
        gloss: 'cancellation of debilitation',
        formedBy: `${p}, debilitated, is rescued because ${list(rules)}`,
        notes: [`The classics (Phaladeepika, Brihat Parashara Hora Shastra) say a rescued planet gives rise after early struggle, sometimes more than an ordinary one. ${rules.length >= 2 ? 'Two or more rules are met, which counts as strong.' : 'One rule is met.'}`],
        kind: 'cancellation',
        strong: rules.length >= 2,
      })
    }
  }
  return out
}

// ---------- Doshas ----------

export interface Dosha {
  id: 'kemadruma' | 'kuja' | 'kaalsarp'
  name: string
  gloss: string
  status: 'present' | 'cancelled' | 'absent' | 'partial'
  detail: string
  cancellations: string[]
}

export function kemadruma(c: VedicChart): Dosha {
  const moon = g(c, 'Moon')
  const others = (['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as Graha[]).map((p) => g(c, p))
  const nextTo = others.filter((x) => [2, 12].includes(houseFrom(moon.sign, x.sign)))
  const base = { id: 'kemadruma' as const, name: 'Kemadruma', gloss: 'the lonely Moon' }
  if (nextTo.length) return { ...base, status: 'absent', detail: `Not formed: ${list(nextTo.map((x) => x.key))} ${nextTo.length > 1 ? 'are' : 'is'} next to the Moon (2nd or 12th sign from it).`, cancellations: [] }
  const canc: string[] = []
  const withMoon = others.filter((x) => x.sign === moon.sign)
  if (withMoon.length) canc.push(`${list(withMoon.map((x) => x.key))} ${withMoon.length > 1 ? 'are' : 'is'} with the Moon`)
  const kFromMoon = others.filter((x) => [4, 7, 10].includes(houseFrom(moon.sign, x.sign)))
  if (kFromMoon.length) canc.push(`${list(kFromMoon.map((x) => x.key))} in a kendra from the Moon`)
  if (c.lagnaKnown) {
    const kFromLagna = others.filter((x) => KENDRA.includes(x.house))
    if (kFromLagna.length) canc.push(`${list(kFromLagna.map((x) => x.key))} in a kendra from the lagna`)
  }
  if (aspects('Jupiter', g(c, 'Jupiter').sign, moon.sign)) canc.push('Jupiter aspects the Moon')
  return {
    ...base,
    status: canc.length ? 'cancelled' : 'present',
    detail: 'No planet (other than the Sun and the nodes) stands in the sign before or after the Moon.',
    cancellations: canc,
  }
}

export function kujaDosha(c: VedicChart): Dosha & { fromLagna: boolean | null; fromMoon: boolean; fromVenus: boolean } {
  const mars = g(c, 'Mars')
  const DOSHA_HOUSES = [1, 2, 4, 7, 8, 12]
  const fromLagna = c.lagnaKnown ? DOSHA_HOUSES.includes(mars.house) : null
  const fromMoon = DOSHA_HOUSES.includes(houseFrom(g(c, 'Moon').sign, mars.sign))
  const fromVenus = DOSHA_HOUSES.includes(houseFrom(g(c, 'Venus').sign, mars.sign))
  const base = { id: 'kuja' as const, name: 'Kuja (Mangal) dosha', gloss: 'the Mars affliction checked before marriage', fromLagna, fromMoon, fromVenus }
  const where = [fromLagna ? 'the lagna' : '', fromMoon ? 'the Moon' : '', fromVenus ? 'Venus' : ''].filter(Boolean)
  const main = fromLagna ?? fromMoon
  if (!main) {
    return { ...base, status: 'absent', detail: `Mars is not in the 1st, 2nd, 4th, 7th, 8th or 12th house from ${c.lagnaKnown ? 'the lagna' : 'the Moon'}.${where.length ? ` It is in one of those places counted from ${list(where)}, which most astrologers treat as mild.` : ''}`, cancellations: [] }
  }
  const h = c.lagnaKnown ? mars.house : houseFrom(g(c, 'Moon').sign, mars.sign)
  const s = mars.sign
  const canc: string[] = []
  if ([0, 7].includes(s)) canc.push('Mars is in its own sign')
  if (s === 9) canc.push('Mars is exalted')
  const special: Record<number, number[]> = { 1: [0], 2: [2, 5], 4: [0, 7], 7: [3, 9], 8: [8, 11], 12: [1, 6] }
  if (special[h]?.includes(s) && !canc.length) canc.push(`Mars in the ${ord(h)} house in this sign is one of the textbook exceptions`)
  if (c.lagnaKnown && [3, 4].includes(c.lagna.sign)) canc.push('for a Cancer or Leo lagna Mars is the yogakaraka, so it does not harm')
  const withMars = (['Jupiter', 'Moon'] as Graha[]).filter((p) => g(c, p).sign === s)
  if (withMars.length) canc.push(`Mars is joined by ${list(withMars)}`)
  if (aspects('Jupiter', g(c, 'Jupiter').sign, s) && g(c, 'Jupiter').sign !== s) canc.push('Jupiter aspects Mars')
  if (c.lagnaKnown) {
    const inFirst = (['Jupiter', 'Venus'] as Graha[]).filter((p) => g(c, p).house === 1)
    if (inFirst.length) canc.push(`${list(inFirst)} in the 1st house protects`)
  }
  return {
    ...base,
    status: canc.length ? 'cancelled' : 'present',
    detail: `Mars is in the ${ord(h)} house from ${c.lagnaKnown ? 'the lagna' : 'the Moon'}${where.length > 1 ? ` (and also counted from ${list(where.filter((w) => w !== (c.lagnaKnown ? 'the lagna' : 'the Moon')))})` : ''}.`,
    cancellations: canc,
  }
}

const KAAL_SARP_NAMES = ['Anant', 'Kulik', 'Vasuki', 'Shankhpal', 'Padma', 'Mahapadma', 'Takshak', 'Karkotak', 'Shankhachood', 'Ghatak', 'Vishdhar', 'Sheshnag']

export function kaalSarp(c: VedicChart): Dosha & { type?: string; direction?: 'rahu-first' | 'ketu-first' } {
  const rahu = g(c, 'Rahu')
  const arcs = SEVEN.map((p) => ({ p, a: (g(c, p).lon - rahu.lon + 360) % 360 }))
  const ahead = arcs.filter((x) => x.a < 180)
  const behind = arcs.filter((x) => x.a >= 180)
  const base = { id: 'kaalsarp' as const, name: 'Kaal Sarp', gloss: 'the serpent of time: every planet on one side of the Rahu–Ketu axis' }
  const type = `${KAAL_SARP_NAMES[rahu.house - 1]}${c.lagnaKnown ? '' : ' (counted from the Moon)'}`
  if (ahead.length === 7 || behind.length === 7) {
    return {
      ...base,
      status: 'present',
      type,
      direction: ahead.length === 7 ? 'rahu-first' : 'ketu-first',
      detail: `All seven planets lie between ${ahead.length === 7 ? 'Rahu and Ketu' : 'Ketu and Rahu'}. By Rahu's house it is the ${type} type${ahead.length === 7 ? '' : '; with the planets hemmed from Ketu to Rahu some call it Kaal Amrit, a milder form'}.`,
      cancellations: [],
    }
  }
  if (ahead.length === 6 || behind.length === 6) {
    const out = (ahead.length === 6 ? behind : ahead)[0].p
    return { ...base, status: 'partial', detail: `Six planets lie on one side of the nodes and only ${out} is outside, so it is not formed; some astrologers call this a partial Kaal Sarp.`, cancellations: [] }
  }
  return { ...base, status: 'absent', detail: `Planets lie on both sides of the Rahu–Ketu axis (${ahead.length} on one side, ${behind.length} on the other).`, cancellations: [] }
}

// ---------- Sade Sati and Saturn transits ----------

export interface SaturnPhase {
  kind: 'sade-sati' | 'ashtama' | 'kantaka'
  start: number
  end: number
  /** Sub-phases of Sade Sati: rising (12th from Moon), peak (over the Moon), setting (2nd from Moon). */
  parts: { house: 12 | 1 | 2 | 8 | 4; start: number; end: number }[]
}

/** Saturn's sidereal sign changes between two moments (scanning every 10 days, refined to the hour). */
export function saturnIngresses(from: number, to: number): { at: number; sign: number }[] {
  const step = 10 * 86400000
  const sign = (t: number) => Math.floor(siderealLon('Saturn', t) / 30)
  const out: { at: number; sign: number }[] = []
  let prev = sign(from)
  for (let t = from + step; t <= to + step; t += step) {
    const s = sign(t)
    if (s !== prev) {
      let lo = t - step
      let hi = t
      while (hi - lo > 3600000) {
        const mid = (lo + hi) / 2
        if (sign(mid) === prev) lo = mid
        else hi = mid
      }
      out.push({ at: hi, sign: s })
      prev = s
    }
  }
  return out
}

/** Sade Sati (Saturn in the 12th, 1st and 2nd from the natal Moon), Ashtama Shani (8th) and Kantaka Shani (4th) between two moments. */
export function saturnPhases(moonSign: number, from: number, to: number): SaturnPhase[] {
  const ing = saturnIngresses(from, to)
  const segs: { sign: number; start: number; end: number }[] = []
  let cur = Math.floor(siderealLon('Saturn', from) / 30)
  let t = from
  for (const x of ing) {
    segs.push({ sign: cur, start: t, end: x.at })
    cur = x.sign
    t = x.at
  }
  segs.push({ sign: cur, start: t, end: to })
  const h = (s: number) => houseFrom(moonSign, s) as 12 | 1 | 2 | 8 | 4
  const out: SaturnPhase[] = []
  const group = (houses: number[], kind: SaturnPhase['kind']) => {
    let open: SaturnPhase | null = null
    for (const s of segs) {
      if (houses.includes(h(s.sign))) {
        if (!open) open = { kind, start: s.start, end: s.end, parts: [] }
        open.end = s.end
        // Each phase starts at Saturn's first entry and ends at its last exit (retrograde steps are folded in).
        const part = open.parts.find((x) => x.house === h(s.sign))
        if (part) part.end = s.end
        else open.parts.push({ house: h(s.sign), start: s.start, end: s.end })
      } else if (open) {
        // A short retrograde step back out (under 400 days) does not end the period.
        const next = segs.find((x) => x.start >= s.end && houses.includes(h(x.sign)))
        if (next && next.start - s.start < 400 * 86400000) continue
        out.push(open)
        open = null
      }
    }
    if (open) out.push(open)
  }
  group([12, 1, 2], 'sade-sati')
  group([8], 'ashtama')
  group([4], 'kantaka')
  return out.sort((a, b) => a.start - b.start)
}

export function saturnNow(moonSign: number, at: number): { house: number; sign: number } {
  const sign = Math.floor(siderealLon('Saturn', at) / 30)
  return { sign, house: houseFrom(moonSign, sign) }
}

