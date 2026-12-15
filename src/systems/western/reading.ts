import { POINT_GLYPH, SIGN_GLYPH, fmtDeg, type Point } from '../../astro/ephemeris'
import type { Reading, ReadingSection } from '../../reading/types'
import { SIGN_ELEMENT, progressed, returns, transits, type WesternChart } from './western'
import { PLAIN_ELEMENT, PLAIN_FORCE, PLAIN_LINK, PLAIN_MODE, PLAIN_MOON_NEED, PLAIN_PHASE, PLAIN_POINT, PLAIN_TRANSIT_VERB } from './plainTexts'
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
    plainTitle: 'Who you are at heart',
    plain: [
      `Your star sign is ${sun.sign}. ${SIGN_TEXT[sun.sign].profile} Watch out for ${SIGN_TEXT[sun.sign].shadow}.`,
      `On the inside, ${PLAIN_MOON_NEED[moon.sign]}. Under stress you may slip into ${SIGN_TEXT[moon.sign].shadow}.${!c.timeKnown ? ' Without a birth time this part is a little less certain.' : ''}`,
      `${c.asc ? `People meeting you for the first time see someone ${kw(SIGN_TEXT[c.asc.sign].keywords)}.` : 'Add your exact birth time and place to see how you come across to others.'} ${PLAIN_PHASE[c.moonPhase.name] ?? ''}`.trim(),
    ],
  })

  sections.push({
    id: 'planets',
    title: 'The planets in your chart',
    native: 'Planets in signs and houses',
    paragraphs: ['Each planet is a part of you; its sign shows the style and its house shows where in life it acts.'],
    bullets: (['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as Point[]).map((k) => planetPara(c, k)),
    plainTitle: 'Your different sides',
    plain: planetsPlain(c),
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
    plainTitle: 'Your natural mix',
    plain: [
      `${PLAIN_ELEMENT[els[0][0]].high}${els[3][1] / total < 0.12 ? ` ${PLAIN_ELEMENT[els[3][0]].low}` : ''}`,
      PLAIN_MODE[mods[0][0]],
      ...(c.hemispheres
        ? [
            `${c.hemispheres.above > c.hemispheres.below ? 'You live a public, outward life and are shaped by the world around you.' : 'Your private life, home and inner world come first.'} ${c.hemispheres.east > c.hemispheres.west ? 'You tend to make your own chances.' : 'You grow most through other people.'}`,
          ]
        : []),
    ],
  })

  const strong = c.aspects.filter((a) => a.orb <= 4 && a.a !== 'Lilith' && a.b !== 'Lilith').slice(0, 12)
  sections.push({
    id: 'aspects',
    title: 'Strongest aspects',
    native: 'How the planets talk to each other',
    paragraphs: ['The tightest angles between planets are the strongest patterns in your personality.'],
    plainTitle: 'How your sides get along',
    plain: aspectsPlain(strong),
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
    plainTitle: 'Love and relationships',
    plain: [
      `In love you are ${kw(SIGN_TEXT[venus.sign].keywords)}, and you are drawn to ${SIGN_TEXT[venus.sign].gift}.`,
      `When you want something or someone, you go after it in ${art(kw(SIGN_TEXT[mars.sign].keywords))} way.`,
      c.cusps ? `You are drawn to partners who are ${kw(SIGN_TEXT[signOf(c.cusps[6])].keywords)}.` : 'Add your birth time to see the kind of partner you are drawn to.',
    ],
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
    plainTitle: 'Work and calling',
    plain: [
      c.mc ? `Your working life goes best when you can be ${kw(SIGN_TEXT[c.mc.sign].keywords)}.` : 'Add your birth time to see more about the work that suits you.',
      `Success comes slowly through ${SIGN_TEXT[saturn.sign].gift}${saturn.house ? `, especially in matters of ${HOUSE_TEXT[saturn.house - 1]}` : ''}. Stick with it, because it builds over the years.`,
      `Luck and growth tend to come through ${SIGN_TEXT[jupiter.sign].gift}${jupiter.house ? `, often in matters of ${HOUSE_TEXT[jupiter.house - 1]}` : ''}.`,
    ],
  })
  sections.push({
    id: 'path',
    title: 'Life direction',
    native: '☊ North Node',
    paragraphs: [
      `North Node in ${node.sign}${node.house ? ` (${ordinal(node.house)} house)` : ''}: your growth lies in becoming more ${kw(SIGN_TEXT[node.sign].keywords)}, and leaving behind the comfort zone of the opposite sign.`,
    ],
    plainTitle: 'Where your life is heading',
    plain: [
      `You grow most by becoming more ${kw(SIGN_TEXT[node.sign].keywords)}${node.house ? `, especially in matters of ${HOUSE_TEXT[node.house - 1]}` : ''}. It may feel unfamiliar at first, and that is the point.`,
      `Out of habit you may fall back on being ${kw(SIGN_TEXT[opposite(node.sign)].keywords)}. Notice when you do, and take one small step the other way.`,
    ],
  })

  // Timing
  const prog = progressed(c, today)
  const tr = transits(c, today)
  const sat = returns(c, 'Saturn', c.utc.getUTCFullYear() + 25, c.utc.getUTCFullYear() + 62)
  const timing: string[] = [
    `Progressed Sun in ${prog.sun.sign} and progressed Moon in ${prog.moon.sign} at age ${Math.floor(prog.age)}. The progressed Moon changes sign about every two and a half years; in ${prog.moon.sign} your emotional focus is on being ${kw(SIGN_TEXT[prog.moon.sign].keywords)}.`,
  ]
  if (sat.length) timing.push(`Saturn returns to its birth place around ${list(sat.map((d) => d.toISOString().slice(0, 7)))}. Each one is a turning point, when life asks you to grow up and take on more responsibility.`)
  sections.push({
    id: 'now',
    title: 'Now: transits and progressions',
    native: 'Timing',
    paragraphs: timing,
    plainTitle: 'This year for you',
    plain: nowPlain(c, prog.moon.sign, tr, sat),
    bullets: tr.length ? tr.map((a) => `${name(a.a)} ${a.glyph} your ${name(a.b)} (${a.name.toLowerCase()}, ${a.applying ? 'building' : 'fading'}): ${name(a.a)}, ${POINT_TEXT[a.a].role}, ${TRANSIT_VERB[a.name]} ${POINT_TEXT[a.b].role}.`) : ['No slow planet is in an exact aspect to your chart right now, so this is a steady period.'],
  })

  const plainHeadline = `You are ${kw(SIGN_TEXT[sun.sign].keywords)} at heart (your star sign is ${sun.sign}), and to feel at ease ${PLAIN_MOON_NEED[moon.sign]}. You have a strong streak of ${PLAIN_ELEMENT[els[0][0]].streak}.`
  return { system: 'western', headline: `${list(big3)}. Strongest element: ${els[0][0]}.`, plainHeadline, sections }
}

const signOf = (lon: number) => (['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const)[Math.floor((((lon % 360) + 360) % 360) / 30)]

const SIGN_ORDER = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const
const opposite = (s: string) => SIGN_ORDER[(SIGN_ORDER.indexOf(s as (typeof SIGN_ORDER)[number]) + 6) % 12]
const your = (k: string) => `your ${PLAIN_POINT[k as keyof typeof PLAIN_POINT]}`
const capFirst = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)

function planetsPlain(c: WesternChart): string[] {
  const ps = c.planets.filter((p) => (['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'] as string[]).includes(p.key))
  const mercury = ps.find((p) => p.key === 'Mercury')!
  const easy = ps.filter((p) => p.dignity === 'domicile' || p.dignity === 'exaltation')
  const hard = ps.filter((p) => p.dignity === 'detriment' || p.dignity === 'fall')
  const back = ps.filter((p) => p.retrograde)
  const out = [`You think and talk in ${art(kw(SIGN_TEXT[mercury.sign].keywords))} way.`]
  const dig: string[] = []
  if (easy.length) dig.push(`Your ${list(easy.map((p) => PLAIN_POINT[p.key]))} ${easy.length > 1 ? 'work' : 'works'} especially smoothly.`)
  if (hard.length) dig.push(`Your ${list(hard.map((p) => PLAIN_POINT[p.key]))} ${hard.length > 1 ? 'take' : 'takes'} more conscious effort, and that brings hard-won wisdom.`)
  out.push(dig.length ? dig.join(' ') : 'None of these sides is especially strong or weak, so they balance each other out.')
  if (back.length) out.push(`Your ${list(back.slice(0, 4).map((p) => PLAIN_POINT[p.key]))} ${back.length > 1 ? 'work' : 'works'} more inwardly, so you tend to rethink before you act there.`)
  return out
}

function aspectsPlain(strong: { a: string; b: string; name: string; nature: string }[]): string[] {
  if (!strong.length) return ['No two sides of you are tightly locked together, so your traits stay fairly separate and easy to work with one at a time.']
  const first = strong[0]
  const out = [`Your strongest pattern links ${your(first.a)} and ${your(first.b)}: they ${PLAIN_LINK[first.name]}.`]
  const easy = strong.slice(1).find((a) => a.nature === 'harmony')
  const hard = strong.slice(1).find((a) => a.nature === 'tension')
  if (easy) out.push(`An easy pairing: ${your(easy.a)} and ${your(easy.b)} ${PLAIN_LINK[easy.name]}.`)
  if (hard) out.push(`A harder pairing: ${your(hard.a)} and ${your(hard.b)} ${PLAIN_LINK[hard.name]}. Give it patience, because this is where you grow.`)
  return out
}

function nowPlain(c: WesternChart, progMoon: keyof typeof SIGN_TEXT, tr: { a: string; b: string; name: string; applying: boolean }[], sat: Date[]): string[] {
  const out = [`Right now your inner focus is on being ${kw(SIGN_TEXT[progMoon].keywords)}. This mood shifts every two to three years.`]
  if (tr.length) {
    out.push(
      tr
        .slice(0, 2)
        .map((a) => `${PLAIN_FORCE[a.a] ?? capFirst(PLAIN_POINT[a.a as keyof typeof PLAIN_POINT])} ${PLAIN_TRANSIT_VERB[a.name]} ${your(a.b)}, ${a.applying ? 'and it is building' : 'though it is fading'}.`)
        .join(' '),
    )
  } else out.push('No big outside pressures are at work right now, so this is a steady time to build.')
  const born = c.utc.getUTCFullYear()
  const ages: number[] = []
  for (const d of sat) {
    const age = d.getUTCFullYear() - born
    if (!ages.some((x) => Math.abs(x - age) <= 2)) ages.push(age)
  }
  if (ages.length) out.push(`Big turning points of growing up and taking on responsibility fall around age${ages.length > 1 ? 's' : ''} ${list(ages.map(String))}.`)
  return out
}

function phaseText(n: string): string {
  return ({
    'New Moon': 'New Moon people are instinctive starters, acting on vision before evidence.',
    'Waxing Crescent': 'Crescent Moon people push past the old to establish something new.',
    'First Quarter': 'First Quarter people are builders who do well with challenges and decisions.',
    'Waxing Gibbous': 'Gibbous Moon people refine and perfect, always asking how it could be better.',
    'Full Moon': 'Full Moon people see both sides and live through relationships and awareness.',
    'Waning Gibbous': 'Disseminating Moon people pass on what they have learned.',
    'Last Quarter': 'Last Quarter people question old systems and rethink their beliefs.',
    'Waning Crescent': 'Balsamic Moon people finish cycles and prepare the ground for what comes next.',
  } as Record<string, string>)[n] ?? ''
}

export { SIGN_ELEMENT }
