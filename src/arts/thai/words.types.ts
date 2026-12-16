// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { AspectKind, DignityKey, Direction, KalaKey, PairKind, ReukGroup, TaksaPlace } from 'suriyayatra'
import type { Body, DayPlanet, ThaiChart, ThaiPlanet, YMD } from './thai.ts'

export type Point = Body | 'ascendant'

export interface PlainLink {
  a: string
  b: string
  good: boolean | null
}

export interface TransitHit {
  aspect: string
  point: string
}

export interface WeekdayWords {
  day: string
  colour: string
  profile: string
  strengths: string
  cautions: string
}

export interface ThaiWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  /** Items joined as a run of separate phrases ("a; b; c" in English). */
  semi: (xs: string[]) => string
  date: (d: YMD) => string
  ordinal: (n: number) => string
  /** A planet's short name, e.g. "Sun". */
  body: (b: Body) => string
  /** A planet's full name with its Thai number, e.g. "Sun (๑ อาทิตย์)". */
  bodyName: (b: Body) => string
  dayPlanet: (p: DayPlanet) => string
  dayPlanetName: (p: DayPlanet) => string
  sign: (s: number) => string
  /** "Taurus (พฤษภ)" in English; the sign once in Thai. */
  signFull: (s: number) => string
  /** "2nd house, Wealth (กดุมภะ)". */
  houseName: (h: number) => string
  /** A house's short theme in running text, e.g. "wealth". */
  houseLower: (h: number) => string
  /** The Thai lunar date as written in a sentence. */
  lunar: (c: ThaiChart) => string

  planetText: Record<Body, { rules: string; gift: string; risk: string }>
  signText: { element: string; quality: string; lagna: string }[]
  /** The rising sign's text in lower case, to follow a colon. */
  lagnaLower: (s: number) => string
  houseText: { en: string; about: string }[]
  dignity: Record<DignityKey, { en: string; text: string }>
  dignityList: (ds: DignityKey[]) => string
  weekday: Record<DayPlanet, WeekdayWords>
  /** A weekday's strengths or cautions as a list for a sentence. */
  semiList: (x: string) => string
  /** The weekday's name in the calendar's heading, without the day/night split. */
  weekdayShort: (p: DayPlanet) => string
  taksa: Record<TaksaPlace, { en: string; text: string }>
  letters: Record<DayPlanet, string>
  reuk: Record<ReukGroup, string>
  maha: Record<DayPlanet, string>
  aspect: Record<AspectKind | 'special', string>
  pair: Record<PairKind, string>
  direction: Record<Direction, string>
  directionPlain: Record<Direction, string>
  kala: Record<KalaKey, { en: string; text: string }>

  plainBody: Record<Body, { label: string; gift: string; watch: string }>
  plainHouse: string[]
  plainArea: string[]
  plainDay: Record<DayPlanet, { name: string; short: string; traits: string }>
  plainMaha: Record<DayPlanet, { theme: string; tip: string }>
  plainReuk: Record<ReukGroup, string>

  /** When the birth day starts: the textbook 06:00 or the sunrise time used. */
  start: (c: ThaiChart) => string

  planet: {
    head: (p: ThaiPlanet) => string
    inHouse: (h: number) => string
    good: (gift: string) => string
    weak: (risk: string) => string
    mixed: (gift: string, risk: string) => string
    retro: string
    lordOf: (houses: number[]) => string
  }
  core: {
    title: string
    native?: string
    plainTitle: string
    born: (c: ThaiChart) => string
    previousDay: (start: string) => string
    lagna: (s: number) => string
    lagnaStar: (c: ThaiChart) => string
    noPlace: string
    noTime: string
    plainBorn: (p: DayPlanet) => string
    plainStrengths: (o: { previous: string | null; p: DayPlanet }) => string
    plainLagna: (s: number) => string
    plainAdd: (timeKnown: boolean) => string
  }
  lord: {
    title: string
    native?: string
    plainTitle: string
    p1: (o: { lord: DayPlanet; sign: number; house: number }) => string
    strong: (ds: DignityKey[]) => string
    weak: (ds: DignityKey[]) => string
    even: string
    plain1: (house: number) => string
    plainStrong: string
    plainWeak: string
    plainEven: string
  }
  planets: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    plainBusy: (areas: number[]) => string
    plainNoTime: string
    plainBack: (bodies: Body[]) => string
    plainNoBack: string
  }
  strength: {
    title: string
    native?: string
    plainTitle: string
    strong: (ps: ThaiPlanet[], top: ThaiPlanet[]) => string
    weak: (ps: ThaiPlanet[]) => string
    kendra: (ps: ThaiPlanet[], gentle: ThaiPlanet[]) => string
    plainStrong: (labels: Body[], first: Body) => string
    plainWeak: (labels: Body[], last: Body) => string
    plainGentle: string
    plainEffort: string
  }
  relations: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    bullet: (o: { from: Point; to: Point; kind: AspectKind | 'special'; pairs: PairKind[] }) => string
    label: (x: Point) => string
    plainFirst: (l: PlainLink) => string
    plainGood: (l: PlainLink) => string
    plainBad: (l: PlainLink) => string
    plainNeutral: string
  }
  houses: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    bullet: (o: { house: number; sign: number; lord: DayPlanet; lordHouse: number; score: number; bodies: Body[] }) => string
    plainIntro: string
    plainEasy: (areas: string[]) => string
    plainHard: (areas: string[]) => string
    plainNone: string
  }
  tanusesh: {
    title: string
    native?: string
    plainTitle: string
    p: (o: { planet: DayPlanet; sign: number; house?: number }) => string
    plain1: (body: Body) => string
    plain2: (house: number) => string
  }
  moon: {
    title: string
    native?: string
    plainTitle: string
    p: (n: { th: string; index: number; quarter: number; reuk: ReukGroup }) => string
    plain1: string
    plain2: (r: ReukGroup) => string
  }
  taksaSection: {
    title: string
    native?: string
    plainTitle: string
    p1: (birth: DayPlanet) => string
    names: (good: DayPlanet[], bad: DayPlanet) => string
    colours: (o: { sri: DayPlanet; det: DayPlanet; montri: DayPlanet; bad: DayPlanet }) => string
    bullet: (place: TaksaPlace, p: DayPlanet) => string
    plain1: (birth: DayPlanet) => string
    plain2: (o: { sri: DayPlanet; det: DayPlanet; montri: DayPlanet; bad: DayPlanet }) => string
    plain3: (sri: DayPlanet, bad: DayPlanet) => string
  }
  periods: {
    title: string
    native?: string
    plainTitle: string
    p1: (o: { planet: DayPlanet; start: YMD; end: YMD }) => string
    p2: (o: { planet: DayPlanet; start: YMD; end: YMD }) => string
    p3: (age: number, planet: DayPlanet) => string
    plain1: (planet: DayPlanet, end: YMD) => string
    plain2: (planet: DayPlanet, end: YMD) => string
    plain3: (planet: DayPlanet) => string
    bullet: (r: { lord: DayPlanet; start: YMD; end: YMD; startAge: number }) => string
  }
  transits: {
    title: string
    native?: string
    plainTitle: string
    intro: string
    bullet: (o: { from: YMD; to: YMD; body: Body; sign: number; hits: TransitHit[]; houses: number[] }) => string
    plainTop: (areas: number[]) => string
    plainFirst: (o: { from: YMD; to: YMD; areas: number[] }) => string
    plainCare: string
  }
  advice: {
    title: string
    native?: string
    plainTitle: string
    dirs: (dir: (h: number) => Direction) => string
    colour: (o: { birth: DayPlanet; sri: DayPlanet; det: DayPlanet }) => string
    lagnaLord: (lord: DayPlanet) => string
    plainDirs: (money: Direction, career: Direction) => string
    plainColour: (o: { birth: DayPlanet; sri: DayPlanet; det: DayPlanet }) => string
    plainLagnaLord: (lord: DayPlanet) => string
  }
  headline: (o: { birth: DayPlanet; lagna?: number; period: DayPlanet }) => string
  plainHeadline: (o: { birth: DayPlanet; period: DayPlanet }) => string
}
