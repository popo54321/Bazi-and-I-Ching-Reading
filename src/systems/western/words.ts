// Every word of the Western astrology reading, kept apart from the rules in
// reading.ts. English is here; Thai is in words.th.ts with the same shape.
// The reading code picks one set with pick(WESTERN_WORDS, lang).
import { POINT_GLYPH, SIGN_GLYPH, fmtDeg, type Point, type Sign } from '../../astro/ephemeris'
import type { Lang } from '../../i18n/lang'
import type { AspectName, Dignity, ElementW, Modality } from './western'
import { PLAIN_ELEMENT, PLAIN_FORCE, PLAIN_LINK, PLAIN_MODE, PLAIN_MOON_NEED, PLAIN_PHASE, PLAIN_POINT, PLAIN_TRANSIT_VERB } from './plainTexts'
import { ASPECT_TEXT, DIGNITY_TEXT, ELEMENT_TEXT, HOUSE_TEXT, MODALITY_TEXT, POINT_TEXT, SIGN_TEXT } from './texts'
import { HOUR_USE, QUARTER } from './westernDays'
import { TH } from './words.th'

export type Key = Point | 'Ascendant' | 'Midheaven'
export type Deg = { degree: number; minute: number; sign: Sign }
export interface SignText { keywords: string; profile: string; gift: string; shadow: string }
/** An aspect as the sentences need it. */
export interface AspectFacts { a: string; b: string; glyph: string; name: string; orb: number; applying: boolean }

export interface WesternWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  sign: Record<Sign, string>
  /** A planet or point as the reading names it ("North Node", "Black Moon Lilith"). */
  point: Record<Key, string>
  /** The shorter name for tables and the calendar ("North Node", "Lilith"). */
  label: Record<Key, string>
  /** "15°31′ Aries". */
  deg: (p: Deg) => string
  signText: Record<Sign, SignText>
  pointText: Record<Key, { role: string; asks: string }>
  houseText: string[]
  aspectText: Record<string, string>
  aspectName: Record<AspectName, string>
  element: Record<ElementW, string>
  modality: Record<Modality, string>
  elementText: Record<string, { high: string; low: string }>
  modalityText: Record<string, string>
  dignityText: Record<string, string>
  dignityName: Record<Dignity, string>
  /** Moon phase names, keyed by the English name the ephemeris gives. */
  phaseName: Record<string, string>
  /** What being born in each Moon phase says about a person. */
  phaseText: Record<string, string>
  plainPoint: Record<Key, string>
  plainMoonNeed: Record<Sign, string>
  plainElement: Record<string, { high: string; low: string; streak: string }>
  plainMode: Record<string, string>
  plainPhase: Record<string, string>
  plainLink: Record<string, string>
  plainForce: Record<string, string>

  headline: (o: { sun: Sign; moon: Sign; asc: Sign | null; element: ElementW }) => string
  plainHeadline: (o: { sun: Sign; moon: Sign; element: ElementW }) => string
  core: {
    title: string
    native: string
    sun: (sign: Sign, house: number | null) => string
    moon: (sign: Sign, timeKnown: boolean) => string
    asc: (asc: Deg, ruler: Point | null) => string
    noAsc: string
    phase: (name: string, illumination: number) => string
    plainTitle: string
    plainSun: (sign: Sign) => string
    plainMoon: (sign: Sign, timeKnown: boolean) => string
    plainAsc: (asc: Sign | null, phase: string) => string
  }
  planets: {
    title: string
    native: string
    intro: string
    bullet: (o: { key: Point; deg: Deg; house: number | null; dignity: Dignity | null; retro: boolean }) => string
    plainTitle: string
    plainMercury: (sign: Sign) => string
    plainEasy: (keys: Key[]) => string
    plainHard: (keys: Key[]) => string
    plainNone: string
    plainBack: (keys: Key[]) => string
  }
  balance: {
    title: string
    native: string
    /** Rows are percentages, strongest first. */
    elements: (rows: [ElementW, number][], high: ElementW, low: ElementW | null) => string
    modes: (rows: [Modality, number][], top: Modality) => string
    hemi: (above: boolean, east: boolean) => string
    plainTitle: string
    plainElements: (high: ElementW, low: ElementW | null) => string
    plainHemi: (above: boolean, east: boolean) => string
  }
  aspects: {
    title: string
    native: string
    intro: string
    plainTitle: string
    bullet: (a: AspectFacts) => string
    plainNone: string
    plainFirst: (a: AspectFacts) => string
    plainEasy: (a: AspectFacts) => string
    plainHard: (a: AspectFacts) => string
  }
  love: {
    title: string
    native: string
    venus: (sign: Sign) => string
    mars: (sign: Sign) => string
    seventh: (sign: Sign) => string
    plainTitle: string
    plainVenus: (sign: Sign) => string
    plainMars: (sign: Sign) => string
    plainSeventh: (sign: Sign | null) => string
  }
  career: {
    title: string
    native: string
    mc: (sign: Sign | null) => string
    saturn: (sign: Sign, house: number | null) => string
    jupiter: (sign: Sign, house: number | null) => string
    fortune: (deg: Deg) => string
    plainTitle: string
    plainMc: (sign: Sign | null) => string
    plainSaturn: (sign: Sign, house: number | null) => string
    plainJupiter: (sign: Sign, house: number | null) => string
  }
  path: {
    title: string
    native: string
    node: (sign: Sign, house: number | null) => string
    plainTitle: string
    plainNode: (sign: Sign, house: number | null) => string
    /** The opposite sign, the comfort zone to leave behind. */
    plainHabit: (opposite: Sign) => string
  }
  now: {
    title: string
    native: string
    plainTitle: string
    prog: (o: { sun: Sign; moon: Sign; age: number }) => string
    saturnReturn: (dates: Date[]) => string
    bullet: (a: AspectFacts) => string
    noTransit: string
    plainProg: (sign: Sign) => string
    plainTransit: (a: AspectFacts) => string
    plainNoTransit: string
    plainAges: (ages: number[]) => string
  }

  /** Calendar words. */
  months: string[]
  weekdays: string[]
  quarter: { name: string; text: string }[]
  /** What each planetary hour suits, as a full line, by ruler. */
  hourLine: Record<string, string>
  /** The same, shorter, for the hover text of each hour. */
  hourUse: Record<string, string>
}

const kwOf = (x: string) => x.replace(/, ([^,]+)$/, ' and $1')
const kw = (s: Sign) => kwOf(SIGN_TEXT[s].keywords)
const art = (x: string) => (/^[aeiou]/i.test(x) ? 'an ' : 'a ') + x
const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const capFirst = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const SIGNS_EN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'] as const
const POINT_NAMES: Key[] = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'Node', 'Lilith', 'Ascendant', 'Midheaven']
const name = (k: string) => (k === 'Node' ? 'North Node' : k === 'Lilith' ? 'Black Moon Lilith' : k)
const your = (k: string) => `your ${PLAIN_POINT[k as Key]}`
const TRANSIT_VERB: Record<string, string> = {
  Conjunction: 'brings its theme straight into',
  Opposition: 'challenges, often through other people,',
  Square: 'puts pressure on',
  Trine: 'eases and supports',
  Sextile: 'opens chances for',
}
const PHASE_TEXT: Record<string, string> = {
  'New Moon': 'New Moon people are instinctive starters, acting on vision before evidence.',
  'Waxing Crescent': 'Crescent Moon people push past the old to establish something new.',
  'First Quarter': 'First Quarter people are builders who do well with challenges and decisions.',
  'Waxing Gibbous': 'Gibbous Moon people refine and perfect, always asking how it could be better.',
  'Full Moon': 'Full Moon people see both sides and live through relationships and awareness.',
  'Waning Gibbous': 'Disseminating Moon people pass on what they have learned.',
  'Last Quarter': 'Last Quarter people question old systems and rethink their beliefs.',
  'Waning Crescent': 'Balsamic Moon people finish cycles and prepare the ground for what comes next.',
}
const PHASES = Object.keys(PHASE_TEXT)
const pct = (rows: [string, number][]) => rows.map(([k, v]) => `${k} ${v}%`).join(', ')

export const EN: WesternWords = {
  list,
  sign: Object.fromEntries(SIGNS_EN.map((s) => [s, s])) as Record<Sign, string>,
  point: Object.fromEntries(POINT_NAMES.map((k) => [k, name(k)])) as Record<Key, string>,
  label: Object.fromEntries(POINT_NAMES.map((k) => [k, k === 'Node' ? 'North Node' : k])) as Record<Key, string>,
  deg: fmtDeg,
  signText: SIGN_TEXT,
  pointText: POINT_TEXT,
  houseText: HOUSE_TEXT,
  aspectText: ASPECT_TEXT,
  aspectName: { Conjunction: 'Conjunction', Opposition: 'Opposition', Trine: 'Trine', Square: 'Square', Sextile: 'Sextile', Quincunx: 'Quincunx' },
  element: { Fire: 'Fire', Earth: 'Earth', Air: 'Air', Water: 'Water' },
  modality: { Cardinal: 'Cardinal', Fixed: 'Fixed', Mutable: 'Mutable' },
  elementText: ELEMENT_TEXT,
  modalityText: MODALITY_TEXT,
  dignityText: DIGNITY_TEXT,
  dignityName: { domicile: 'domicile', exaltation: 'exaltation', detriment: 'detriment', fall: 'fall' },
  phaseName: Object.fromEntries(PHASES.map((p) => [p, p])),
  phaseText: PHASE_TEXT,
  plainPoint: PLAIN_POINT,
  plainMoonNeed: PLAIN_MOON_NEED,
  plainElement: PLAIN_ELEMENT,
  plainMode: PLAIN_MODE,
  plainPhase: PLAIN_PHASE,
  plainLink: PLAIN_LINK,
  plainForce: PLAIN_FORCE,

  headline: (o) => `${list([`Sun in ${o.sun}`, `Moon in ${o.moon}`, ...(o.asc ? [`${o.asc} rising`] : [])])}. Strongest element: ${o.element}.`,
  plainHeadline: (o) =>
    `You are ${kw(o.sun)} at heart (your star sign is ${o.sun}), and to feel at ease ${PLAIN_MOON_NEED[o.moon]}. You have a strong streak of ${PLAIN_ELEMENT[o.element].streak}.`,
  core: {
    title: 'Your Big Three',
    native: '☉ ☽ ↑',
    sun: (s, house) =>
      `Sun in ${s}. ${SIGN_TEXT[s].profile} Your gifts are ${SIGN_TEXT[s].gift}; watch for ${SIGN_TEXT[s].shadow}.${house ? ` With the Sun in the ${ordinal(house)} house, you find yourself through ${HOUSE_TEXT[house - 1]}.` : ''}`,
    moon: (s, timeKnown) =>
      `Moon in ${s}. Emotionally you are ${kw(s)}. You feel safe through ${SIGN_TEXT[s].gift}, and under stress you may slip into ${SIGN_TEXT[s].shadow}.${!timeKnown ? ' The Moon moves about 13° a day, so without a birth time its sign may be uncertain near a sign boundary.' : ''}`,
    asc: (asc, ruler) => `${asc.sign} rising (${fmtDeg(asc)}). People first meet you as ${kw(asc.sign)}. Your chart ruler is ${ruler}, so its placement colours your whole life path.`,
    noAsc: 'Rising sign: add an exact birth time and place to see your ascendant and houses.',
    phase: (n, ill) => `The Moon was a ${n} (${ill}% lit) when you were born. ${PHASE_TEXT[n] ?? ''}`,
    plainTitle: 'Who you are at heart',
    plainSun: (s) => `Your star sign is ${s}. ${SIGN_TEXT[s].profile} Watch out for ${SIGN_TEXT[s].shadow}.`,
    plainMoon: (s, timeKnown) => `On the inside, ${PLAIN_MOON_NEED[s]}. Under stress you may slip into ${SIGN_TEXT[s].shadow}.${!timeKnown ? ' Without a birth time this part is a little less certain.' : ''}`,
    plainAsc: (asc, phase) =>
      `${asc ? `People meeting you for the first time see someone ${kw(asc)}.` : 'Add your exact birth time and place to see how you come across to others.'} ${PLAIN_PHASE[phase] ?? ''}`.trim(),
  },
  planets: {
    title: 'The planets in your chart',
    native: 'Planets in signs and houses',
    intro: 'Each planet is a part of you; its sign shows the style and its house shows where in life it acts.',
    bullet: ({ key, deg, house, dignity, retro }) => {
      const h = house ? ` In the ${ordinal(house)} house, it plays out through ${HOUSE_TEXT[house - 1]}.` : ''
      const dig = dignity ? ` It is ${DIGNITY_TEXT[dignity]}.` : ''
      const rx = retro ? ' It was retrograde at your birth, which turns its energy inward: you rethink and revisit before acting.' : ''
      return `${POINT_GLYPH[key]} ${name(key)} in ${deg.sign} ${SIGN_GLYPH[deg.sign]} (${fmtDeg(deg)}): ${POINT_TEXT[key].role} take ${art(kw(deg.sign))} form.${h}${dig}${rx}`
    },
    plainTitle: 'Your different sides',
    plainMercury: (s) => `You think and talk in ${art(kw(s))} way.`,
    plainEasy: (ks) => `Your ${list(ks.map((k) => PLAIN_POINT[k]))} ${ks.length > 1 ? 'work' : 'works'} especially smoothly.`,
    plainHard: (ks) => `Your ${list(ks.map((k) => PLAIN_POINT[k]))} ${ks.length > 1 ? 'take' : 'takes'} more conscious effort, and that brings hard-won wisdom.`,
    plainNone: 'None of these sides is especially strong or weak, so they balance each other out.',
    plainBack: (ks) => `Your ${list(ks.map((k) => PLAIN_POINT[k]))} ${ks.length > 1 ? 'work' : 'works'} more inwardly, so you tend to rethink before you act there.`,
  },
  balance: {
    title: 'Balance of elements and modes',
    native: 'Fire · Earth · Air · Water',
    elements: (rows, high, low) => `Elements: ${pct(rows)}. ${ELEMENT_TEXT[high].high} ${low ? ELEMENT_TEXT[low].low : ''}`.trim(),
    modes: (rows, top) => `Modes: ${pct(rows)}. ${MODALITY_TEXT[top]}`,
    hemi: (above, east) =>
      `${above ? 'Most planets are above the horizon: you live a public, outward life and are shaped by the world around you.' : 'Most planets are below the horizon: your private life, home and inner world come first.'} ${east ? 'The eastern emphasis makes you self-directed: you create your own chances.' : 'The western emphasis makes you relationship-oriented: you grow through other people.'}`,
    plainTitle: 'Your natural mix',
    plainElements: (high, low) => `${PLAIN_ELEMENT[high].high}${low ? ` ${PLAIN_ELEMENT[low].low}` : ''}`,
    plainHemi: (above, east) =>
      `${above ? 'You live a public, outward life and are shaped by the world around you.' : 'Your private life, home and inner world come first.'} ${east ? 'You tend to make your own chances.' : 'You grow most through other people.'}`,
  },
  aspects: {
    title: 'Strongest aspects',
    native: 'How the planets talk to each other',
    intro: 'The tightest angles between planets are the strongest patterns in your personality.',
    plainTitle: 'How your sides get along',
    bullet: (a) => `${name(a.a)} ${a.glyph} ${name(a.b)} (${a.name}, ${a.orb}°): ${POINT_TEXT[a.a as Key].role} and ${POINT_TEXT[a.b as Key].role} ${ASPECT_TEXT[a.name]}.`,
    plainNone: 'No two sides of you are tightly locked together, so your traits stay fairly separate and easy to work with one at a time.',
    plainFirst: (a) => `Your strongest pattern links ${your(a.a)} and ${your(a.b)}: they ${PLAIN_LINK[a.name]}.`,
    plainEasy: (a) => `An easy pairing: ${your(a.a)} and ${your(a.b)} ${PLAIN_LINK[a.name]}.`,
    plainHard: (a) => `A harder pairing: ${your(a.a)} and ${your(a.b)} ${PLAIN_LINK[a.name]}. Give it patience, because this is where you grow.`,
  },
  love: {
    title: 'Love and relationships',
    native: '♀ ♂ · 7th house',
    venus: (s) => `Venus in ${s}: you love in ${art(kw(s))} way and are drawn to ${SIGN_TEXT[s].gift}.`,
    mars: (s) => `Mars in ${s}: desire and pursuit are ${kw(s)}.`,
    seventh: (s) => `Your 7th house of partnership starts in ${s}: you are drawn to partners who are ${kw(s)}.`,
    plainTitle: 'Love and relationships',
    plainVenus: (s) => `In love you are ${kw(s)}, and you are drawn to ${SIGN_TEXT[s].gift}.`,
    plainMars: (s) => `When you want something or someone, you go after it in ${art(kw(s))} way.`,
    plainSeventh: (s) => (s ? `You are drawn to partners who are ${kw(s)}.` : 'Add your birth time to see the kind of partner you are drawn to.'),
  },
  career: {
    title: 'Career and calling',
    native: 'MC · 10th house · ♄ ♃',
    mc: (s) => (s ? `Your Midheaven is in ${s}: your public path calls for being ${kw(s)}.` : 'Add a birth time for the Midheaven, the point of career and reputation.'),
    saturn: (s, h) => `Saturn in ${s}${h ? ` in the ${ordinal(h)} house` : ''}: mastery comes slowly through ${SIGN_TEXT[s].gift}${h ? `, in the area of ${HOUSE_TEXT[h - 1]}` : ''}.`,
    jupiter: (s, h) => `Jupiter in ${s}${h ? ` in the ${ordinal(h)} house` : ''}: luck and growth come through ${SIGN_TEXT[s].gift}.`,
    fortune: (d) => `Your Part of Fortune is at ${fmtDeg(d)}, pointing to where wellbeing and material luck come most easily.`,
    plainTitle: 'Work and calling',
    plainMc: (s) => (s ? `Your working life goes best when you can be ${kw(s)}.` : 'Add your birth time to see more about the work that suits you.'),
    plainSaturn: (s, h) => `Success comes slowly through ${SIGN_TEXT[s].gift}${h ? `, especially in matters of ${HOUSE_TEXT[h - 1]}` : ''}. Stick with it, because it builds over the years.`,
    plainJupiter: (s, h) => `Luck and growth tend to come through ${SIGN_TEXT[s].gift}${h ? `, often in matters of ${HOUSE_TEXT[h - 1]}` : ''}.`,
  },
  path: {
    title: 'Life direction',
    native: '☊ North Node',
    node: (s, h) => `North Node in ${s}${h ? ` (${ordinal(h)} house)` : ''}: your growth lies in becoming more ${kw(s)}, and leaving behind the comfort zone of the opposite sign.`,
    plainTitle: 'Where your life is heading',
    plainNode: (s, h) => `You grow most by becoming more ${kw(s)}${h ? `, especially in matters of ${HOUSE_TEXT[h - 1]}` : ''}. It may feel unfamiliar at first, and that is the point.`,
    plainHabit: (s) => `Out of habit you may fall back on being ${kw(s)}. Notice when you do, and take one small step the other way.`,
  },
  now: {
    title: 'Now: transits and progressions',
    native: 'Timing',
    plainTitle: 'This year for you',
    prog: (o) =>
      `Progressed Sun in ${o.sun} and progressed Moon in ${o.moon} at age ${o.age}. The progressed Moon changes sign about every two and a half years; in ${o.moon} your emotional focus is on being ${kw(o.moon)}.`,
    saturnReturn: (ds) =>
      `Saturn returns to its birth place around ${list(ds.map((d) => d.toISOString().slice(0, 7)))}. Each one is a turning point, when life asks you to grow up and take on more responsibility.`,
    bullet: (a) =>
      `${name(a.a)} ${a.glyph} your ${name(a.b)} (${a.name.toLowerCase()}, ${a.applying ? 'building' : 'fading'}): ${name(a.a)}, ${POINT_TEXT[a.a as Key].role}, ${TRANSIT_VERB[a.name]} ${POINT_TEXT[a.b as Key].role}.`,
    noTransit: 'No slow planet is in an exact aspect to your chart right now, so this is a steady period.',
    plainProg: (s) => `Right now your inner focus is on being ${kw(s)}. This mood shifts every two to three years.`,
    plainTransit: (a) => `${PLAIN_FORCE[a.a] ?? capFirst(PLAIN_POINT[a.a as Key])} ${PLAIN_TRANSIT_VERB[a.name]} ${your(a.b)}, ${a.applying ? 'and it is building' : 'though it is fading'}.`,
    plainNoTransit: 'No big outside pressures are at work right now, so this is a steady time to build.',
    plainAges: (ages) => `Big turning points of growing up and taking on responsibility fall around age${ages.length > 1 ? 's' : ''} ${list(ages.map(String))}.`,
  },

  months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  quarter: QUARTER.map((q) => ({ name: q.name, text: q.text })),
  hourLine: Object.fromEntries(Object.entries(HOUR_USE).map(([k, v]) => [k, `${k} hours suit ${v}.`])),
  hourUse: HOUR_USE,
}

export const WESTERN_WORDS: Record<Lang, WesternWords> = { en: EN, th: TH }

