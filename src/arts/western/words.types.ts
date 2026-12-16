// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Point, Sign } from '../../astro/ephemeris.ts'
import type { AspectName, Dignity, ElementW, Modality } from './western.ts'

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
