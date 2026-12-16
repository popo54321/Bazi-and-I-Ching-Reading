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
import { EN, type Cancel, type FromPoint, type RescueRule, type VedicWords, type WeakNote } from './words'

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

/** How two grahas are linked: same sign, mutual aspect, or exchange of signs (parivartana). */
export function linkOf(c: VedicChart, a: Graha, b: Graha, w: VedicWords = EN): string | null {
  const A = g(c, a)
  const B = g(c, b)
  if (A.sign === B.sign) return w.yoga.link.together
  if (SIGN_LORD[A.sign] === b && SIGN_LORD[B.sign] === a) return w.yoga.link.exchange
  if (aspects(a, A.sign, B.sign) && aspects(b, B.sign, A.sign)) return w.yoga.link.mutual
  return null
}

function weakNotes(c: VedicChart, p: Graha): WeakNote[] {
  const x = g(c, p)
  const out: WeakNote[] = []
  if (x.dignity === 'debilitated') out.push({ kind: 'debilitated', p })
  if (x.combust) out.push({ kind: 'combust', p })
  if (DUSTHANA.includes(x.house)) out.push({ kind: 'dusthana', p, house: x.house })
  const bad = housesRuled(c, p).filter((h) => DUSTHANA.includes(h))
  if (bad.length && p !== lordOfHouse(c, 1)) out.push({ kind: 'rules', p, houses: bad })
  return out
}

export function findYogas(c: VedicChart, w: VedicWords = EN): Yoga[] {
  const out: Yoga[] = []
  const Y = w.yoga
  const weakText = (ns: WeakNote[]) => ns.map(Y.weak)
  const moon = g(c, 'Moon')
  const fromMoon = (p: Graha) => houseFrom(moon.sign, g(c, p).sign)

  // Gajakesari: Jupiter in a kendra from the Moon.
  if (KENDRA.includes(fromMoon('Jupiter'))) {
    const j = g(c, 'Jupiter')
    const notes = [Y.gajakesari.from(fromMoon('Jupiter'))]
    const weak = j.dignity === 'debilitated' || j.combust || j.dignity === 'enemy' || j.dignity === 'great enemy'
    if (weak) notes.push(Y.gajakesari.weak)
    out.push({ id: 'gajakesari', name: Y.gajakesari.name, gloss: Y.gajakesari.gloss, formedBy: Y.gajakesari.formedBy, notes, kind: 'lunar', strong: !weak })
  }

  // Budhaditya: Sun and Mercury in the same sign.
  const me = g(c, 'Mercury')
  if (me.sign === g(c, 'Sun').sign) {
    out.push({
      id: 'budhaditya',
      name: Y.budhaditya.name,
      gloss: Y.budhaditya.gloss,
      formedBy: Y.budhaditya.formedBy(c.lagnaKnown ? me.house : null),
      notes: me.combust ? [Y.budhaditya.combust(me.sunDistance)] : [Y.budhaditya.clear(me.sunDistance)],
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
        const [nm, gift] = Y.mahapurusha.names[p]!
        const notes = [Y.mahapurusha.at(p, x.dignity, x.house)]
        if (x.combust) notes.push(Y.mahapurusha.combust(p))
        out.push({ id: `mahapurusha-${p}`, name: Y.mahapurusha.name(nm), gloss: Y.mahapurusha.gloss(gift), formedBy: Y.mahapurusha.formedBy(p), notes, kind: 'mahapurusha', strong: !x.combust })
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
          name: Y.yogakaraka.name,
          gloss: Y.yogakaraka.gloss,
          formedBy: Y.yogakaraka.formedBy(p, [...k, ...t].sort((a, b) => a - b)),
          notes: weakNotes(c, p).length ? [Y.yogakaraka.reduced(weakText(weakNotes(c, p)))] : [Y.yogakaraka.good(p, g(c, p).house)],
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
        const link = linkOf(c, a, b, w)
        if (!link) continue
        seen.add(key)
        const roles = (p: Graha) => housesRuled(c, p).filter((h) => KENDRA.includes(h) || TRIKONA.includes(h))
        const weak = [...weakNotes(c, a), ...weakNotes(c, b)]
        out.push({
          id: `raja-${key}`,
          name: Y.raja.name,
          gloss: Y.raja.gloss,
          formedBy: Y.raja.formedBy({ a, ar: roles(a), b, br: roles(b), link }),
          notes: weak.length ? [Y.raja.mixed(weakText(weak))] : [Y.raja.good],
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
        const link = linkOf(c, a, b, w)
        if (!link) continue
        dseen.add(key)
        const roles = (p: Graha) => housesRuled(c, p).filter((h) => [1, 2, 5, 9, 11].includes(h))
        const weak = [...weakNotes(c, a), ...weakNotes(c, b)].filter((n) => n.kind !== 'rules')
        out.push({
          id: `dhana-${key}`,
          name: Y.dhana.name,
          gloss: Y.dhana.gloss,
          formedBy: Y.raja.formedBy({ a, ar: roles(a), b, br: roles(b), link }),
          notes: weak.length ? [Y.dhana.weaker(weakText(weak))] : [Y.dhana.good],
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
      return fromLagna ? ('lagna' as const) : fromMoon ? ('moon' as const) : null
    }
    const rules: RescueRule[] = []
    const kd = inKendra(dispositor)
    if (dispositor !== p && kd) rules.push({ kind: 'dispositor-kendra', q: dispositor, from: kd })
    const ke = exaltedHere ? inKendra(exaltedHere) : null
    if (exaltedHere && exaltedHere !== p && ke) rules.push({ kind: 'exalted-kendra', q: exaltedHere, from: ke })
    const kl = inKendra(exaltLord)
    if (exaltLord !== p && exaltLord !== dispositor && kl) rules.push({ kind: 'exaltlord-kendra', q: exaltLord, p, from: kl })
    if (dispositor !== p && (g(c, dispositor).sign === s || aspects(dispositor, g(c, dispositor).sign, s))) rules.push({ kind: 'dispositor-joins', q: dispositor })
    if (dispositor !== p && SIGN_LORD[g(c, dispositor).sign] === p) rules.push({ kind: 'exchange', p, q: dispositor })
    if (x.d9 === EXALT[p]!.sign) rules.push({ kind: 'navamsa', p })
    if (rules.length) {
      out.push({
        id: `neecha-${p}`,
        name: Y.neecha.name,
        gloss: Y.neecha.gloss,
        formedBy: Y.neecha.formedBy(p, rules.map(Y.neecha.rule)),
        notes: [Y.neecha.note(rules.length)],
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

export function kemadruma(c: VedicChart, w: VedicWords = EN): Dosha {
  const D = w.dosha
  const moon = g(c, 'Moon')
  const others = (['Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'] as Graha[]).map((p) => g(c, p))
  const nextTo = others.filter((x) => [2, 12].includes(houseFrom(moon.sign, x.sign)))
  const base = { id: 'kemadruma' as const, name: D.kemadruma.name, gloss: D.kemadruma.gloss }
  if (nextTo.length) return { ...base, status: 'absent', detail: D.kemadruma.absent(nextTo.map((x) => x.key)), cancellations: [] }
  const canc: Cancel[] = []
  const withMoon = others.filter((x) => x.sign === moon.sign)
  if (withMoon.length) canc.push({ kind: 'with-moon', ps: withMoon.map((x) => x.key) })
  const kFromMoon = others.filter((x) => [4, 7, 10].includes(houseFrom(moon.sign, x.sign)))
  if (kFromMoon.length) canc.push({ kind: 'kendra-moon', ps: kFromMoon.map((x) => x.key) })
  if (c.lagnaKnown) {
    const kFromLagna = others.filter((x) => KENDRA.includes(x.house))
    if (kFromLagna.length) canc.push({ kind: 'kendra-lagna', ps: kFromLagna.map((x) => x.key) })
  }
  if (aspects('Jupiter', g(c, 'Jupiter').sign, moon.sign)) canc.push({ kind: 'jupiter-moon' })
  return {
    ...base,
    status: canc.length ? 'cancelled' : 'present',
    detail: D.kemadruma.detail,
    cancellations: canc.map(D.cancel),
  }
}

export function kujaDosha(c: VedicChart, w: VedicWords = EN): Dosha & { fromLagna: boolean | null; fromMoon: boolean; fromVenus: boolean } {
  const D = w.dosha
  const mars = g(c, 'Mars')
  const DOSHA_HOUSES = [1, 2, 4, 7, 8, 12]
  const fromLagna = c.lagnaKnown ? DOSHA_HOUSES.includes(mars.house) : null
  const fromMoon = DOSHA_HOUSES.includes(houseFrom(g(c, 'Moon').sign, mars.sign))
  const fromVenus = DOSHA_HOUSES.includes(houseFrom(g(c, 'Venus').sign, mars.sign))
  const base = { id: 'kuja' as const, name: D.kuja.name, gloss: D.kuja.gloss, fromLagna, fromMoon, fromVenus }
  const where = ([fromLagna ? 'lagna' : '', fromMoon ? 'moon' : '', fromVenus ? 'venus' : ''] as const).filter(Boolean) as FromPoint[]
  const main = fromLagna ?? fromMoon
  if (!main) {
    return { ...base, status: 'absent', detail: D.kuja.absent({ known: c.lagnaKnown, where }), cancellations: [] }
  }
  const h = c.lagnaKnown ? mars.house : houseFrom(g(c, 'Moon').sign, mars.sign)
  const s = mars.sign
  const canc: Cancel[] = []
  if ([0, 7].includes(s)) canc.push({ kind: 'mars-own' })
  if (s === 9) canc.push({ kind: 'mars-exalted' })
  const special: Record<number, number[]> = { 1: [0], 2: [2, 5], 4: [0, 7], 7: [3, 9], 8: [8, 11], 12: [1, 6] }
  if (special[h]?.includes(s) && !canc.length) canc.push({ kind: 'textbook', house: h })
  if (c.lagnaKnown && [3, 4].includes(c.lagna.sign)) canc.push({ kind: 'yogakaraka' })
  const withMars = (['Jupiter', 'Moon'] as Graha[]).filter((p) => g(c, p).sign === s)
  if (withMars.length) canc.push({ kind: 'mars-joined', ps: withMars })
  if (aspects('Jupiter', g(c, 'Jupiter').sign, s) && g(c, 'Jupiter').sign !== s) canc.push({ kind: 'jupiter-mars' })
  if (c.lagnaKnown) {
    const inFirst = (['Jupiter', 'Venus'] as Graha[]).filter((p) => g(c, p).house === 1)
    if (inFirst.length) canc.push({ kind: 'first-protects', ps: inFirst })
  }
  const mainFrom: FromPoint = c.lagnaKnown ? 'lagna' : 'moon'
  return {
    ...base,
    status: canc.length ? 'cancelled' : 'present',
    detail: D.kuja.detail({ house: h, known: c.lagnaKnown, also: where.length > 1 ? where.filter((x) => x !== mainFrom) : [] }),
    cancellations: canc.map(D.cancel),
  }
}

export function kaalSarp(c: VedicChart, w: VedicWords = EN): Dosha & { type?: string; direction?: 'rahu-first' | 'ketu-first' } {
  const K = w.dosha.kaalSarp
  const rahu = g(c, 'Rahu')
  const arcs = SEVEN.map((p) => ({ p, a: (g(c, p).lon - rahu.lon + 360) % 360 }))
  const ahead = arcs.filter((x) => x.a < 180)
  const behind = arcs.filter((x) => x.a >= 180)
  const base = { id: 'kaalsarp' as const, name: K.name, gloss: K.gloss }
  const type = K.type(rahu.house, c.lagnaKnown)
  if (ahead.length === 7 || behind.length === 7) {
    return {
      ...base,
      status: 'present',
      type,
      direction: ahead.length === 7 ? 'rahu-first' : 'ketu-first',
      detail: K.present({ rahuFirst: ahead.length === 7, type }),
      cancellations: [],
    }
  }
  if (ahead.length === 6 || behind.length === 6) {
    const out = (ahead.length === 6 ? behind : ahead)[0].p
    return { ...base, status: 'partial', detail: K.partial(out), cancellations: [] }
  }
  return { ...base, status: 'absent', detail: K.absent(ahead.length, behind.length), cancellations: [] }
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

