import { POINT_GLYPH, SIGN_GLYPH, fmtDeg, type Point } from '../../astro/ephemeris'
import type { Reading, ReadingSection } from '../../reading/types'
import { SIGN_ELEMENT, progressed, returns, transits, type WesternChart } from './western'
import { ASPECT_TEXT, DIGNITY_TEXT, ELEMENT_TEXT, HOUSE_TEXT, MODALITY_TEXT, POINT_TEXT, SIGN_TEXT } from './texts'

const kw = (x: string) => x.replace(/, ([^,]+)$/, ' and $1')
const art = (x: string) => (/^[aeiou]/i.test(x) ? 'an ' : 'a ') + x
const TRANSIT_VERB: Record<string, string> = {
  Conjunction: 'brings its theme straight into',
  Opposition: 'challenges, often through other people,',
  Square: 'puts pressure on',
  Trine: 'eases and supports',
  Sextile: 'opens chances for',
}
const name = (k: string) => (k === 'Node' ? 'North Node' : k === 'Lilith' ? 'Black Moon Lilith' : k)

function planetPara(c: WesternChart, k: Point): string {
  const p = c.planets.find((x) => x.key === k)!
  const s = SIGN_TEXT[p.sign]
  const house = p.house ? ` In the ${ordinal(p.house)} house, it plays out through ${HOUSE_TEXT[p.house - 1]}.` : ''
  const dig = p.dignity ? ` It is ${DIGNITY_TEXT[p.dignity]}.` : ''
  const rx = p.retrograde && k !== 'Node' ? ' It was retrograde at your birth, which turns its energy inward: you rethink and revisit before acting.' : ''
  return `${POINT_GLYPH[k]} ${name(k)} in ${p.sign} ${SIGN_GLYPH[p.sign]} (${fmtDeg(p)}): ${POINT_TEXT[k].role} take ${art(kw(s.keywords))} form.${house}${dig}${rx}`
}

const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

export function westernReading(c: WesternChart, today = new Date()): Reading {
  const sun = c.planets[0]
  const moon = c.planets[1]
  const sections: ReadingSection[] = []
  const big3 = [`Sun in ${sun.sign}`, `Moon in ${moon.sign}`, c.asc ? `${c.asc.sign} rising` : null].filter(Boolean) as string[]

  sections.push({
    id: 'core',
    title: 'Your Big Three',
    native: '☉ ☽ ↑',
    paragraphs: [
      `Sun in ${sun.sign}. ${SIGN_TEXT[sun.sign].profile} Your gifts are ${SIGN_TEXT[sun.sign].gift}; watch for ${SIGN_TEXT[sun.sign].shadow}.${sun.house ? ` With the Sun in the ${ordinal(sun.house)} house, you find yourself through ${HOUSE_TEXT[sun.house - 1]}.` : ''}`,
      `Moon in ${moon.sign}. Emotionally you are ${kw(SIGN_TEXT[moon.sign].keywords)}. You feel safe through ${SIGN_TEXT[moon.sign].gift}, and under stress you may slip into ${SIGN_TEXT[moon.sign].shadow}.${!c.timeKnown ? ' The Moon moves about 13° a day, so without a birth time its sign may be uncertain near a sign boundary.' : ''}`,
      c.asc
        ? `${c.asc.sign} rising (${fmtDeg(c.asc)}). People first meet you as ${kw(SIGN_TEXT[c.asc.sign].keywords)}. Your chart ruler is ${c.chartRuler}, so its placement colours your whole life path.`
        : 'Rising sign: add an exact birth time and place to see your ascendant and houses.',
      `The Moon was a ${c.moonPhase.name} (${c.moonPhase.illumination}% lit) when you were born. ${phaseText(c.moonPhase.name)}`,
    ],
  })

  sections.push({
    id: 'planets',
    title: 'The planets in your chart',
    native: 'Planets in signs and houses',
    paragraphs: ['Each planet is a part of you; its sign shows the style and its house shows where in life it acts.'],
    bullets: (['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as Point[]).map((k) => planetPara(c, k)),
  })

  const els = Object.entries(c.elements).sort((a, b) => b[1] - a[1])
  const total = els.reduce((t, e) => t + e[1], 0)
  const mods = Object.entries(c.modalities).sort((a, b) => b[1] - a[1])
  sections.push({
    id: 'balance',
    title: 'Balance of elements and modes',
    native: 'Fire · Earth · Air · Water',
    paragraphs: [
      `Elements: ${els.map(([k, v]) => `${k} ${Math.round((v / total) * 100)}%`).join(', ')}. ${ELEMENT_TEXT[els[0][0]].high} ${els[3][1] / total < 0.12 ? ELEMENT_TEXT[els[3][0]].low : ''}`.trim(),
      `Modes: ${mods.map(([k, v]) => `${k} ${Math.round((v / total) * 100)}%`).join(', ')}. ${MODALITY_TEXT[mods[0][0]]}`,
      ...(c.hemispheres
        ? [
            `${c.hemispheres.above > c.hemispheres.below ? 'Most planets are above the horizon: you live a public, outward life and are shaped by the world around you.' : 'Most planets are below the horizon: your private life, home and inner world come first.'} ${c.hemispheres.east > c.hemispheres.west ? 'The eastern emphasis makes you self-directed: you create your own chances.' : 'The western emphasis makes you relationship-oriented: you grow through other people.'}`,
          ]
        : []),
    ],
  })

  const strong = c.aspects.filter((a) => a.orb <= 4 && a.a !== 'Lilith' && a.b !== 'Lilith').slice(0, 12)
  sections.push({
    id: 'aspects',
    title: 'Key aspects',
    native: 'How the planets talk to each other',
    paragraphs: ['The tightest angles between planets are the strongest patterns in your personality.'],
    bullets: strong.map((a) => `${name(a.a)} ${a.glyph} ${name(a.b)} (${a.name}, ${a.orb}°): ${POINT_TEXT[a.a].role} and ${POINT_TEXT[a.b].role} ${ASPECT_TEXT[a.name]}.`),
  })

  // Life areas
  const venus = c.planets.find((p) => p.key === 'Venus')!
  const mars = c.planets.find((p) => p.key === 'Mars')!
  const saturn = c.planets.find((p) => p.key === 'Saturn')!
  const jupiter = c.planets.find((p) => p.key === 'Jupiter')!
  const node = c.planets.find((p) => p.key === 'Node')!
  sections.push({
    id: 'love',
    title: 'Love and relationships',
    native: '♀ ♂ · 7th house',
    paragraphs: [
      `Venus in ${venus.sign}: you love in ${art(kw(SIGN_TEXT[venus.sign].keywords))} way and are drawn to ${SIGN_TEXT[venus.sign].gift}.`,
      `Mars in ${mars.sign}: desire and pursuit are ${kw(SIGN_TEXT[mars.sign].keywords)}.`,
      c.cusps ? `Your 7th house of partnership starts in ${signOf(c.cusps[6])}: you are drawn to partners who are ${kw(SIGN_TEXT[signOf(c.cusps[6])].keywords)}.` : '',
    ].filter(Boolean),
  })
  sections.push({
    id: 'career',
    title: 'Career and calling',
    native: 'MC · 10th house · ♄ ♃',
    paragraphs: [
      c.mc ? `Your Midheaven is in ${c.mc.sign}: your public path calls for being ${kw(SIGN_TEXT[c.mc.sign].keywords)}.` : 'Add a birth time for the Midheaven, the point of career and reputation.',
      `Saturn in ${saturn.sign}${saturn.house ? ` in the ${ordinal(saturn.house)} house` : ''}: mastery comes slowly through ${SIGN_TEXT[saturn.sign].gift}${saturn.house ? `, in the area of ${HOUSE_TEXT[saturn.house - 1]}` : ''}.`,
      `Jupiter in ${jupiter.sign}${jupiter.house ? ` in the ${ordinal(jupiter.house)} house` : ''}: luck and growth come through ${SIGN_TEXT[jupiter.sign].gift}.`,
      c.fortune ? `Your Part of Fortune is at ${fmtDeg(c.fortune)}, pointing to where wellbeing and material luck come most easily.` : '',
    ].filter(Boolean),
  })
  sections.push({
    id: 'path',
    title: 'Life direction',
    native: '☊ North Node',
    paragraphs: [
      `North Node in ${node.sign}${node.house ? ` (${ordinal(node.house)} house)` : ''}: your growth lies in becoming more ${kw(SIGN_TEXT[node.sign].keywords)}, and leaving behind the comfort zone of the opposite sign.`,
    ],
  })

  // Timing
  const prog = progressed(c, today)
  const tr = transits(c, today)
  const sat = returns(c, 'Saturn', c.utc.getUTCFullYear() + 25, c.utc.getUTCFullYear() + 62)
  const timing: string[] = [
    `Progressed Sun in ${prog.sun.sign} and progressed Moon in ${prog.moon.sign} at age ${Math.floor(prog.age)}. The progressed Moon changes sign about every two and a half years; in ${prog.moon.sign} your emotional focus is on being ${kw(SIGN_TEXT[prog.moon.sign].keywords)}.`,
  ]
  if (sat.length) timing.push(`Saturn returns to its birth place around ${list(sat.map((d) => d.toISOString().slice(0, 7)))}. These are major turning points of maturity and responsibility.`)
  sections.push({
    id: 'now',
    title: 'Now: transits and progressions',
    native: 'Timing',
    paragraphs: timing,
    bullets: tr.length ? tr.map((a) => `${name(a.a)} ${a.glyph} your ${name(a.b)} (${a.name.toLowerCase()}, ${a.applying ? 'building' : 'fading'}): ${name(a.a)}, ${POINT_TEXT[a.a].role}, ${TRANSIT_VERB[a.name]} ${POINT_TEXT[a.b].role}.`) : ['No major slow-planet transits are exact right now: a steady period.'],
  })

  return { system: 'western', headline: `${list(big3)}. Strongest element: ${els[0][0]}.`, sections }
}

const signOf = (lon: number) => (['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const)[Math.floor((((lon % 360) + 360) % 360) / 30)]

function phaseText(n: string): string {
  return ({
    'New Moon': 'New Moon people are instinctive starters, acting on vision before evidence.',
    'Waxing Crescent': 'Crescent Moon people push past the old to establish something new.',
    'First Quarter': 'First Quarter people are builders who thrive on challenge and decisions.',
    'Waxing Gibbous': 'Gibbous Moon people refine and perfect, always asking how it could be better.',
    'Full Moon': 'Full Moon people see both sides and live through relationships and awareness.',
    'Waning Gibbous': 'Disseminating Moon people share what they have learned and teach.',
    'Last Quarter': 'Last Quarter people question old systems and reorient their beliefs.',
    'Waning Crescent': 'Balsamic Moon people are visionaries who finish cycles and prepare the future.',
  } as Record<string, string>)[n] ?? ''
}

export { SIGN_ELEMENT }
