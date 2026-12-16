import { type Point, type Sign } from '../../astro/ephemeris.ts'
import type { Reading, ReadingSection } from '../../reading/types.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { SIGN_ELEMENT, progressed, returns, transits, type ElementW, type Modality, type WesternChart } from './western.ts'
import { WESTERN_WORDS, type AspectFacts, type Key, type WesternWords } from './words.ts'

const SIGN_ORDER = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const
const signOf = (lon: number) => SIGN_ORDER[Math.floor((((lon % 360) + 360) % 360) / 30)]
const opposite = (s: string) => SIGN_ORDER[(SIGN_ORDER.indexOf(s as (typeof SIGN_ORDER)[number]) + 6) % 12]
const MINOR: Point[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']

export function westernReading(c: WesternChart, today = new Date(), lang: Lang = 'en'): Reading {
  const w = pick(WESTERN_WORDS, lang)
  const sun = c.planets[0]
  const moon = c.planets[1]
  const sections: ReadingSection[] = []

  sections.push({
    id: 'core',
    title: w.core.title,
    native: w.core.native,
    paragraphs: [
      w.core.sun(sun.sign, sun.house),
      w.core.moon(moon.sign, c.timeKnown),
      c.asc ? w.core.asc(c.asc, c.chartRuler) : w.core.noAsc,
      w.core.phase(c.moonPhase.name, c.moonPhase.illumination),
    ],
    plainTitle: w.core.plainTitle,
    plain: [w.core.plainSun(sun.sign), w.core.plainMoon(moon.sign, c.timeKnown), w.core.plainAsc(c.asc?.sign ?? null, c.moonPhase.name)],
  })

  sections.push({
    id: 'planets',
    title: w.planets.title,
    native: w.planets.native,
    paragraphs: [w.planets.intro],
    bullets: MINOR.map((k) => {
      const p = c.planets.find((x) => x.key === k)!
      return w.planets.bullet({ key: k, deg: p, house: p.house, dignity: p.dignity, retro: p.retrograde && k !== 'Node' })
    }),
    plainTitle: w.planets.plainTitle,
    plain: planetsPlain(c, w),
  })

  const els = Object.entries(c.elements).sort((a, b) => b[1] - a[1]) as [ElementW, number][]
  const total = els.reduce((t, e) => t + e[1], 0)
  const mods = Object.entries(c.modalities).sort((a, b) => b[1] - a[1]) as [Modality, number][]
  const low = els[3][1] / total < 0.12 ? els[3][0] : null
  const pct = <T,>(rows: [T, number][]) => rows.map(([k, v]) => [k, Math.round((v / total) * 100)] as [T, number])
  const hemi = c.hemispheres ? { above: c.hemispheres.above > c.hemispheres.below, east: c.hemispheres.east > c.hemispheres.west } : null
  sections.push({
    id: 'balance',
    title: w.balance.title,
    native: w.balance.native,
    paragraphs: [
      w.balance.elements(pct(els), els[0][0], low),
      w.balance.modes(pct(mods), mods[0][0]),
      ...(hemi ? [w.balance.hemi(hemi.above, hemi.east)] : []),
    ],
    plainTitle: w.balance.plainTitle,
    plain: [w.balance.plainElements(els[0][0], low), w.plainMode[mods[0][0]], ...(hemi ? [w.balance.plainHemi(hemi.above, hemi.east)] : [])],
  })

  const strong = c.aspects.filter((a) => a.orb <= 4 && a.a !== 'Lilith' && a.b !== 'Lilith').slice(0, 12)
  sections.push({
    id: 'aspects',
    title: w.aspects.title,
    native: w.aspects.native,
    paragraphs: [w.aspects.intro],
    plainTitle: w.aspects.plainTitle,
    plain: aspectsPlain(strong, w),
    bullets: strong.map((a) => w.aspects.bullet(a)),
  })

  // Life areas
  const venus = c.planets.find((p) => p.key === 'Venus')!
  const mars = c.planets.find((p) => p.key === 'Mars')!
  const saturn = c.planets.find((p) => p.key === 'Saturn')!
  const jupiter = c.planets.find((p) => p.key === 'Jupiter')!
  const node = c.planets.find((p) => p.key === 'Node')!
  const seventh = c.cusps ? signOf(c.cusps[6]) : null
  sections.push({
    id: 'love',
    title: w.love.title,
    native: w.love.native,
    paragraphs: [w.love.venus(venus.sign), w.love.mars(mars.sign), seventh ? w.love.seventh(seventh) : ''].filter(Boolean),
    plainTitle: w.love.plainTitle,
    plain: [w.love.plainVenus(venus.sign), w.love.plainMars(mars.sign), w.love.plainSeventh(seventh)],
  })
  sections.push({
    id: 'career',
    title: w.career.title,
    native: w.career.native,
    paragraphs: [w.career.mc(c.mc?.sign ?? null), w.career.saturn(saturn.sign, saturn.house), w.career.jupiter(jupiter.sign, jupiter.house), c.fortune ? w.career.fortune(c.fortune) : ''].filter(Boolean),
    plainTitle: w.career.plainTitle,
    plain: [w.career.plainMc(c.mc?.sign ?? null), w.career.plainSaturn(saturn.sign, saturn.house), w.career.plainJupiter(jupiter.sign, jupiter.house)],
  })
  sections.push({
    id: 'path',
    title: w.path.title,
    native: w.path.native,
    paragraphs: [w.path.node(node.sign, node.house)],
    plainTitle: w.path.plainTitle,
    plain: [w.path.plainNode(node.sign, node.house), w.path.plainHabit(opposite(node.sign))],
  })

  // Timing
  const prog = progressed(c, today)
  const tr = transits(c, today)
  const sat = returns(c, 'Saturn', c.utc.getUTCFullYear() + 25, c.utc.getUTCFullYear() + 62)
  const timing: string[] = [w.now.prog({ sun: prog.sun.sign, moon: prog.moon.sign, age: Math.floor(prog.age) })]
  if (sat.length) timing.push(w.now.saturnReturn(sat))
  sections.push({
    id: 'now',
    title: w.now.title,
    native: w.now.native,
    paragraphs: timing,
    plainTitle: w.now.plainTitle,
    plain: nowPlain(c, prog.moon.sign, tr, sat, w),
    bullets: tr.length ? tr.map((a) => w.now.bullet(a)) : [w.now.noTransit],
  })

  return {
    system: 'western',
    headline: w.headline({ sun: sun.sign, moon: moon.sign, asc: c.asc?.sign ?? null, element: els[0][0] }),
    plainHeadline: w.plainHeadline({ sun: sun.sign, moon: moon.sign, element: els[0][0] }),
    sections,
  }
}

function planetsPlain(c: WesternChart, w: WesternWords): string[] {
  const ps = c.planets.filter((p) => (MINOR as string[]).includes(p.key))
  const mercury = ps.find((p) => p.key === 'Mercury')!
  const easy = ps.filter((p) => p.dignity === 'domicile' || p.dignity === 'exaltation').map((p) => p.key as Key)
  const hard = ps.filter((p) => p.dignity === 'detriment' || p.dignity === 'fall').map((p) => p.key as Key)
  const back = ps.filter((p) => p.retrograde).map((p) => p.key as Key)
  const out = [w.planets.plainMercury(mercury.sign)]
  const dig: string[] = []
  if (easy.length) dig.push(w.planets.plainEasy(easy))
  if (hard.length) dig.push(w.planets.plainHard(hard))
  out.push(dig.length ? dig.join(' ') : w.planets.plainNone)
  if (back.length) out.push(w.planets.plainBack(back.slice(0, 4)))
  return out
}

function aspectsPlain(strong: (AspectFacts & { nature: string })[], w: WesternWords): string[] {
  if (!strong.length) return [w.aspects.plainNone]
  const out = [w.aspects.plainFirst(strong[0])]
  const easy = strong.slice(1).find((a) => a.nature === 'harmony')
  const hard = strong.slice(1).find((a) => a.nature === 'tension')
  if (easy) out.push(w.aspects.plainEasy(easy))
  if (hard) out.push(w.aspects.plainHard(hard))
  return out
}

function nowPlain(c: WesternChart, progMoon: Sign, tr: AspectFacts[], sat: Date[], w: WesternWords): string[] {
  const out = [w.now.plainProg(progMoon)]
  if (tr.length) out.push(tr.slice(0, 2).map((a) => w.now.plainTransit(a)).join(' '))
  else out.push(w.now.plainNoTransit)
  const born = c.utc.getUTCFullYear()
  const ages: number[] = []
  for (const d of sat) {
    const age = d.getUTCFullYear() - born
    if (!ages.some((x) => Math.abs(x - age) <= 2)) ages.push(age)
  }
  if (ages.length) out.push(w.now.plainAges(ages))
  return out
}

export { SIGN_ELEMENT }
