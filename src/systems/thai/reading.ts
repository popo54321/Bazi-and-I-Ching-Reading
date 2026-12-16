import type { Reading, ReadingSection } from '../../reading/types'
import { pick, type Lang } from '../../i18n/lang'
import { DAY_PLANET_BODY, DAY_PLANET_TH, S, fmtThaiDeg, upcomingTransits, type Body, type DayPlanet, type ThaiChart, type ThaiPlanet, type YMD } from './thai'
import { DIGNITY_TEXT, WEEKDAY_TEXT } from './texts'
import { EN, THAI_WORDS, type PlainLink, type Point, type ThaiWords } from './words'

export const fmtDate = (d: YMD) => EN.date(d)
export const bodyName = (b: Body, w: ThaiWords = EN) => w.bodyName(b)
export const dayPlanetName = (p: DayPlanet, w: ThaiWords = EN) => w.dayPlanetName(p)

const bodyOf = (p: DayPlanet): Body => DAY_PLANET_BODY[p]

export function dignityScore(p: ThaiPlanet): number {
  return p.dignities.reduce((s, d) => s + DIGNITY_TEXT[d].strength, 0)
}

function planetPara(c: ThaiChart, p: ThaiPlanet, w: ThaiWords): string {
  const t = w.planetText[p.key]
  const parts = [w.planet.head(p)]
  if (p.house) parts.push(w.planet.inHouse(p.house))
  for (const d of p.dignities) parts.push(w.dignity[d].text)
  const score = dignityScore(p)
  if (score > 0) parts.push(w.planet.good(t.gift))
  else if (score < 0) parts.push(w.planet.weak(t.risk))
  else parts.push(w.planet.mixed(t.gift, t.risk))
  if (p.retrograde) parts.push(w.planet.retro)
  if (c.houses && p.house) {
    const ruled = c.houses.filter((h) => bodyOf(h.lord) === p.key).map((h) => h.house)
    if (ruled.length) parts.push(w.planet.lordOf(ruled))
  }
  return parts.join(' ')
}

export function thaiReading(c: ThaiChart, lang: Lang = 'en'): Reading {
  const w = pick(THAI_WORDS, lang)
  const sections: ReadingSection[] = []
  const lagnaSign = c.lagna?.sign
  const moon = c.planets.find((p) => p.key === 'moon')!
  const birth = c.weekday.planet

  // 1. Birth day and rising sign
  const core: string[] = [w.core.born(c)]
  if (c.weekday.previousDay) core.push(w.core.previousDay(w.start(c)))
  if (lagnaSign != null) {
    core.push(w.core.lagna(lagnaSign))
    core.push(w.core.lagnaStar(c))
  } else {
    core.push(c.timeKnown ? w.core.noPlace : w.core.noTime)
  }
  const corePlain = [
    w.core.plainBorn(birth),
    w.core.plainStrengths({ previous: c.weekday.previousDay ? w.start(c) : null, p: birth }),
    lagnaSign != null ? w.core.plainLagna(lagnaSign) : w.core.plainAdd(c.timeKnown),
  ]
  sections.push({ id: 'core', title: w.core.title, native: w.core.native, paragraphs: core, plainTitle: w.core.plainTitle, plain: corePlain })

  // 2. Lord of the rising sign
  if (c.houses) {
    const lord = c.houses[0].lord
    const lp = c.planets.find((p) => p.key === bodyOf(lord))!
    const score = dignityScore(lp)
    const L = w.lord
    sections.push({
      id: 'lord',
      title: L.title,
      native: L.native,
      paragraphs: [L.p1({ lord, sign: lp.sign, house: lp.house! }), score > 0 ? L.strong(lp.dignities) : score < 0 ? L.weak(lp.dignities) : L.even],
      tone: score > 0 ? 'favourable' : score < 0 ? 'challenging' : 'mixed',
      plainTitle: L.plainTitle,
      plain: [L.plain1(lp.house!), score > 0 ? L.plainStrong : score < 0 ? L.plainWeak : L.plainEven],
    })
  }

  // 3. The planets
  sections.push({
    id: 'planets',
    title: w.planets.title,
    native: w.planets.native,
    paragraphs: [w.planets.intro],
    bullets: c.planets.map((p) => planetPara(c, p, w)),
    plainTitle: w.planets.plainTitle,
    plain: planetsPlain(c, w),
  })

  // 4. Strong and weak planets
  const scored = c.planets.filter((p) => p.dignities.length).sort((a, b) => dignityScore(b) - dignityScore(a))
  const strong = scored.filter((p) => dignityScore(p) > 0)
  const weak = scored.filter((p) => dignityScore(p) < 0)
  const kendra = c.houses ? c.planets.filter((p) => p.house && [1, 4, 7, 10].includes(p.house)) : []
  const isBenefic = (p: ThaiPlanet) => (S.BENEFICS as readonly number[]).includes(p.num)
  const B = w.strength
  const bal: string[] = []
  if (strong.length) bal.push(B.strong(strong, strong.slice(0, 3)))
  if (weak.length) bal.push(B.weak(weak))
  if (kendra.length) bal.push(B.kendra(kendra, kendra.filter(isBenefic)))
  const balPlain: string[] = []
  if (strong.length) balPlain.push(B.plainStrong(strong.slice(0, 3).map((p) => p.key), strong[0].key))
  if (weak.length) balPlain.push(B.plainWeak(weak.slice(-3).map((p) => p.key), weak[weak.length - 1].key))
  if (kendra.length) balPlain.push(kendra.some(isBenefic) ? B.plainGentle : B.plainEffort)
  if (bal.length) sections.push({ id: 'strength', title: B.title, native: B.native, paragraphs: bal, plainTitle: B.plainTitle, plain: balPlain })

  // 5. Relations between planets
  if (c.aspects) {
    const seen = new Set<string>()
    const bullets: string[] = []
    const links: PlainLink[] = []
    for (const a of c.aspects) {
      if (a.strength < 100) continue
      const key = [a.from, a.to].sort().join('-')
      if (seen.has(key)) continue
      seen.add(key)
      let pairs: ReturnType<typeof S.planetPair> = []
      let good: boolean | null = a.kind === 'trikon' || a.kind === 'yok' ? true : null
      if (a.from !== 'ascendant' && a.to !== 'ascendant') {
        const pa = S.dignityPlanet(a.from)
        const pb = S.dignityPlanet(a.to)
        if (pa && pb) {
          pairs = S.planetPair(pa, pb)
          if (pairs.includes('sattru')) good = false
          else if (pairs.length) good = true
        }
      }
      links.push({ a: w.relations.label(a.from as Point), b: w.relations.label(a.to as Point), good })
      bullets.push(w.relations.bullet({ from: a.from as Point, to: a.to as Point, kind: a.kind, pairs }))
    }
    if (bullets.length)
      sections.push({
        id: 'relations',
        title: w.relations.title,
        native: w.relations.native,
        paragraphs: [w.relations.intro],
        bullets,
        plainTitle: w.relations.plainTitle,
        plain: relationsPlain(links, w),
      })
  }

  // 6. The twelve houses
  if (c.houses) {
    sections.push({
      id: 'houses',
      title: w.houses.title,
      native: w.houses.native,
      paragraphs: [w.houses.intro],
      plainTitle: w.houses.plainTitle,
      plain: housesPlain(c, w),
      bullets: c.houses.map((h) => {
        const lp = c.planets.find((p) => p.key === bodyOf(h.lord))!
        return w.houses.bullet({ house: h.house, sign: h.sign, lord: h.lord, lordHouse: h.lordHouse, score: dignityScore(lp), bodies: h.bodies })
      }),
    })
  }

  // 7. Tanusesh
  if (c.tanusesh) {
    const tp = c.planets.find((p) => p.key === bodyOf(c.tanusesh!))!
    const T = w.tanusesh
    sections.push({
      id: 'tanusesh',
      title: T.title,
      native: T.native,
      paragraphs: [T.p({ planet: c.tanusesh, sign: tp.sign, house: tp.house })],
      plainTitle: T.plainTitle,
      plain: [T.plain1(tp.key), T.plain2(tp.house ?? 1)],
    })
  }

  // 8. The Moon's mansion
  sections.push({
    id: 'moon',
    title: w.moon.title,
    native: w.moon.native,
    paragraphs: [w.moon.p(moon.nakshatra)],
    plainTitle: w.moon.plainTitle,
    plain: [w.moon.plain1, w.moon.plain2(moon.nakshatra.reuk)],
  })

  // 9. Taksa
  const K = w.taksaSection
  const places = Object.entries(c.taksa) as [keyof typeof c.taksa, DayPlanet][]
  const good = (['ศรี', 'เดช', 'มนตรี'] as const).map((k) => c.taksa[k])
  const bad = c.taksa['กาลกิณี']
  const cols = { sri: c.taksa['ศรี'], det: c.taksa['เดช'], montri: c.taksa['มนตรี'], bad }
  sections.push({
    id: 'taksa',
    title: K.title,
    native: K.native,
    paragraphs: [K.p1(birth), K.names(good, bad), K.colours(cols)],
    bullets: places.map(([k, p]) => K.bullet(k, p)),
    plainTitle: K.plainTitle,
    plain: [K.plain1(birth), K.plain2(cols), K.plain3(c.taksa['ศรี'], bad)],
  })

  // 10. Life periods
  const m = c.maha
  const yearLord = (c.taksaYear.landed === 9 ? 8 : c.taksaYear.landed) as DayPlanet
  const P = w.periods
  const nowAt = c.mahaRound.findIndex((r) => r.lord === m.lord.planet)
  const next = nowAt >= 0 ? c.mahaRound[nowAt + 1] : undefined
  sections.push({
    id: 'periods',
    title: P.title,
    native: P.native,
    paragraphs: [
      P.p1({ planet: m.lord.planet, start: m.lord.start, end: m.lord.end }),
      P.p2({ planet: m.sub.planet, start: m.sub.start, end: m.sub.end }),
      ...(next ? [P.next(next)] : []),
      P.p3(c.age, yearLord),
    ],
    plainTitle: P.plainTitle,
    plain: [P.plain1(m.lord.planet, m.lord.end), P.plain2(m.sub.planet, m.sub.end), ...(next ? [P.plainNext(next)] : []), P.plain3(yearLord)],
    bullets: c.mahaRound.map((r) => P.bullet(r)),
  })

  // 11. Coming months
  const tr = upcomingTransits(c, 6)
  if (tr.length) {
    sections.push({
      id: 'transits',
      title: w.transits.title,
      native: w.transits.native,
      paragraphs: [w.transits.intro],
      plainTitle: w.transits.plainTitle,
      plain: transitsPlain(tr.slice(0, 10), w),
      bullets: tr.slice(0, 10).map((h) =>
        w.transits.bullet({
          from: h.window.from,
          to: h.window.to,
          body: h.body,
          sign: h.sign,
          hits: h.hits.map((x) => ({ aspect: x.aspect, point: x.point })),
          houses: [...new Set(h.hits.flatMap((x) => x.effectHouses.map((e) => e.house)))],
        }),
      ),
    })
  }

  // 12. Practical advice
  const A = w.advice
  const colour = { birth, sri: c.taksa['ศรี'], det: c.taksa['เดช'] }
  const lagnaLord = c.houses ? c.houses[0].lord : null
  const dirOf = (h: number) => c.houses![h - 1].direction
  const adv: string[] = []
  if (c.houses) adv.push(A.dirs(dirOf))
  adv.push(A.colour(colour))
  if (lagnaLord) adv.push(A.lagnaLord(lagnaLord))
  const advPlain: string[] = []
  if (c.houses) advPlain.push(A.plainDirs(dirOf(2), dirOf(10)))
  advPlain.push(A.plainColour(colour))
  if (lagnaLord) advPlain.push(A.plainLagnaLord(lagnaLord))
  sections.push({ id: 'advice', title: A.title, native: A.native, paragraphs: adv, plainTitle: A.plainTitle, plain: advPlain })

  const headline = w.headline({ birth, lagna: lagnaSign, period: m.lord.planet })
  const plainHeadline = w.plainHeadline({ birth, period: m.lord.planet })
  return { system: 'thai', headline, plainHeadline, sections }
}

function planetsPlain(c: ThaiChart, w: ThaiWords): string[] {
  const out: string[] = []
  if (c.houses) {
    const busy = c.houses
      .filter((h) => h.bodies.length)
      .sort((a, b) => b.bodies.length - a.bodies.length || a.house - b.house)
      .slice(0, 2)
    out.push(w.planets.plainBusy(busy.map((h) => h.house)))
  } else {
    out.push(w.planets.plainNoTime)
  }
  const back = c.planets.filter((p) => p.retrograde)
  out.push(back.length ? w.planets.plainBack(back.map((p) => p.key)) : w.planets.plainNoBack)
  return out
}

function relationsPlain(links: PlainLink[], w: ThaiWords): string[] {
  const out = [w.relations.plainFirst(links[0])]
  const good = links.slice(1).find((l) => l.good === true)
  const bad = links.slice(1).find((l) => l.good === false)
  if (good) out.push(w.relations.plainGood(good))
  if (bad) out.push(w.relations.plainBad(bad))
  if (!good && !bad && links[0].good == null) out.push(w.relations.plainNeutral)
  return out
}

function housesPlain(c: ThaiChart, w: ThaiWords): string[] {
  const scoreOf = (lord: DayPlanet) => dignityScore(c.planets.find((p) => p.key === bodyOf(lord))!)
  const easy = c.houses!.filter((h) => scoreOf(h.lord) > 0).map((h) => w.plainArea[h.house - 1]).slice(0, 4)
  const hard = c.houses!.filter((h) => scoreOf(h.lord) < 0).map((h) => w.plainArea[h.house - 1]).slice(0, 4)
  const out = [w.houses.plainIntro]
  if (easy.length) out.push(w.houses.plainEasy(easy))
  if (hard.length) out.push(w.houses.plainHard(hard))
  if (!easy.length && !hard.length) out.push(w.houses.plainNone)
  return out
}

function transitsPlain(tr: ReturnType<typeof upcomingTransits>, w: ThaiWords): string[] {
  const count = new Map<number, number>()
  for (const h of tr) for (const x of new Set(h.hits.flatMap((y) => y.effectHouses.map((e) => e.house)))) count.set(x, (count.get(x) ?? 0) + 1)
  const top = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 3).map(([h]) => h)
  const first = tr[0]
  const firstAreas = [...new Set(first.hits.flatMap((x) => x.effectHouses.map((e) => e.house)))].slice(0, 3)
  const out: string[] = []
  if (top.length) out.push(w.transits.plainTop(top))
  out.push(w.transits.plainFirst({ from: first.window.from, to: first.window.to, areas: firstAreas }))
  out.push(w.transits.plainCare)
  return out
}


export function thaiText(c: ThaiChart, name?: string): string {
  const lines = [`Thai astrology chart (สุริยยาตร์, sidereal)${name ? ` for ${name}` : ''}`]
  lines.push(`Born ${fmtDate(c.birth)}, ${c.weekday.dayTh} (${WEEKDAY_TEXT[c.weekday.planet].day}), ${c.lunar.label}, ปี${c.animal}, BE ${c.be}, CS ${c.cs}`)
  if (c.lagna) lines.push(`ลัคนา (rising): ${fmtThaiDeg(c.lagna)}, ${c.lagna.nakshatra.th}`)
  for (const p of c.planets)
    lines.push(
      `${p.num} ${p.th} (${p.en}): ${fmtThaiDeg(p)}${p.house ? `, house ${p.house} ${S.HOUSE_TH[p.house - 1]}` : ''}${p.dignities.length ? `, ${p.dignities.map((d) => S.DIGNITY_TH[d]).join('/')}` : ''}${p.retrograde ? ', พักร์' : ''}, ${p.nakshatra.th}`,
    )
  if (c.tanusesh) lines.push(`ตนุเศษ: ${c.tanusesh} ${DAY_PLANET_TH[c.tanusesh]}`)
  lines.push('ทักษา: ' + Object.entries(c.taksa).map(([k, v]) => `${k} ${DAY_PLANET_TH[v]}`).join(', '))
  lines.push(`มหาทักษา now: ${DAY_PLANET_TH[c.maha.lord.planet]} (${fmtDate(c.maha.lord.start)} to ${fmtDate(c.maha.lord.end)}), sub ${DAY_PLANET_TH[c.maha.sub.planet]} (${fmtDate(c.maha.sub.start)} to ${fmtDate(c.maha.sub.end)})`)
  return lines.join('\n')
}
