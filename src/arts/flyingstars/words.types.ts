// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Element } from '../../core/luoshu/index.ts'
import type { FormationId, MansionStar, Mountain, NatalChart, Palace, Star, Timeliness } from './flyingstars.ts'
import type { ROOM_TEXT, FlyingStarText } from './texts.ts'

export type Group = 'East' | 'West'

/** What a part of the home is good for, decided by the rules in reading.ts. */
export type GoodFor = 'both' | 'work' | 'rest' | 'everyday'

export type Activity = 'move' | 'renovate' | 'start'

/** The facts one sector line is written from. */
export interface SectorFacts {
  palace: Palace
  base: Star
  mountain: Star
  facing: Star
  mountainState: Timeliness
  facingState: Timeliness
  /** What the mountain star and the facing star bring, in season or out. */
  mountainText: string
  facingText: string
  pair: string
  /** Both stars are in season and differ, so the good side of the pair shows. */
  bothNote: boolean
  suits: string[]
  cures: string[]
}

export interface AfflictionFacts {
  what: 'year' | 'month'
  branch: string
  /** Index of the branch, 0 for 子. */
  branchIndex: number
  centre: string
  five: Palace
  two: Palace
  taiSui: Mountain
  breaker: Mountain
  sanSha: { palace: Palace; mountains: string }
}

export interface FlyingStarsWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  palace: Record<Palace, string>
  starFs: Record<Star, FlyingStarText>
  timeliness: Record<Timeliness, { zh: string; en: string }>
  pairText: Record<string, string>
  formation: Record<FormationId, { zh: string; en: string; text: string; good: boolean | null }>
  mansion: Record<MansionStar, { zh: string; en: string; text: string; use: string }>
  kua: Record<Star, { trigram: string; nature: string }>
  officer: Record<string, { zh: string; en: string; text: string }>
  room: typeof ROOM_TEXT
  elementCure: Record<Element, string>
  plainKua: Record<Star, { image: string; short: string }>
  plainFormation: Record<FormationId, string>
  plainNotes: string[]
  /** The twelve animals, from the Rat. */
  animal: string[]
  monthName: string[]
  /** Start of solar month i (0 = the 寅 month), short: "4 Feb". */
  solarStart: (i: number) => string
  /** The same start written out: "4 February". */
  solarStartFull: (i: number) => string
  group: Record<Group, string>
  /** A day of the month in full: "15 December 2026". */
  date: (day: number, month: number, year: number) => string

  sector: {
    /** Cure for a 5 or a 2 out of season. */
    metal: string
    /** Two stars whose elements clash, with the element that bridges them. */
    clash: (ctrl: Element, controlled: Element, bridge: Element) => string
    quarrel: string
    centre: string
  }
  visit: {
    fiveOnHeavy: string
    five: string
    twoOnFive: string
    two: string
    period: string
    threeOnTwo: string
    sevenOnThree: string
    nineOnEarth: string
    taiSui: (zh: string) => string
    breaker: (kind: 'year' | 'month', zh: string) => string
    sanSha: string
  }

  kuaCore: {
    title: string
    p1: (o: { kua: Star; solarYear: number }) => string
    tie: string
    group: (g: Group) => string
    bullet: (m: MansionStar, p: Palace) => string
    plainTitle: string
    plain1: (kua: Star, best: Palace) => string
    plain2: (d: Record<MansionStar, Palace>) => string
    plainTie: string
  }
  kuaUse: {
    title: string
    paragraphs: (d: Record<MansionStar, Palace>) => string[]
    plainTitle: string
    plain: (d: Record<MansionStar, Palace>) => string[]
  }
  sectorLine: (s: SectorFacts) => string
  overlayLine: (p: Palace, star: string, notes: string[]) => string
  affliction: (a: AfflictionFacts) => string
  chartSummary: (c: NatalChart) => string
  sectorsPlain: (o: { b1: Palace; b2: Palace; use: GoodFor; weakest: Palace; weak: boolean; heavy: boolean }) => string[]
  yearPlain: (o: { year: number; five: Palace; two: Palace; avoid: Palace[]; taiSui: Palace; sanSha: Palace; lift: Palace[] }) => string[]
  monthPlain: (o: { start: number; five: Palace; two: Palace; overlap: Palace[] }) => string[]

  natal: {
    title: (name: string) => string
    plainTitle: (name: string) => string
    facing: (o: { name: string; c: NatalChart; start: number }) => string
    method: (c: NatalChart) => string
    voidLine: (c: NatalChart) => string
    forms: (forms: FormationId[]) => string
    formLine: (f: FormationId) => string
    plain: (o: { name: string; facing: Palace; voidLine: boolean; tone: 'favourable' | 'challenging' | 'mixed' }) => string
  }
  rooms: {
    title: (name: string) => string
    intro: string
    plainTitle: (name: string) => string
  }
  layout: {
    title: (name: string) => string
    plainTitle: (name: string) => string
    money: (period: Star, at: Palace[]) => string
    people: (period: Star, at: Palace[]) => string
    quiet: (at: Palace[]) => string
    overall: (best: Palace[], weakest: Palace[]) => string
    house: (o: { sitting: Palace; houseGroup: Group; houseGua: Star; group: Group; fits: boolean; back: MansionStar; front: MansionStar }) => string
    both: (bed: Palace[], desk: Palace[]) => string
    plain: (o: { money: Palace[]; desk: Palace[]; people: Palace[]; bed: Palace[]; quiet: Palace[]; fits: boolean }) => string[]
  }
  year: {
    title: (name: string, year: number) => string
    intro: string
    plainTitle: (name: string) => string
  }
  month: {
    title: (name: string, start: number) => string
    native: (branch: string) => string
    intro: string
    plainTitle: (name: string) => string
  }
  next: {
    title: (name: string, year: number) => string
    p: (o: { five: Palace; two: Palace; m5: Star; f5: Star; m2: Star; f2: Star; sanSha: Palace }) => string
    plainTitle: (name: string) => string
    plain: (o: { year: number; five: Palace; two: Palace; sanSha: Palace; sanShaCovered: boolean }) => string[]
  }
  none: { title: string; p: string; plainTitle: string; plain: string }
  notes: { title: string; paragraphs: (centre: string) => string[]; plainTitle: string }
  headKua: (o: { kua: Star; group: Group; best: Palace }) => string
  headHome: (o: { name: string; c: NatalChart }) => string
  headJoin: (parts: string[]) => string
  plainHeadline: (o: { kua: Star; best: Palace; home?: { name: string; spot: Palace } }) => string

  calendar: {
    activity: Record<Activity, string>
    activityShort: Record<Activity, string>
    reasonBreaker: string
    reasonNothing: string
    reasonAvoid: (words: string[]) => string
    reasonSuits: (words: string[], close: boolean) => string
    reasonClose: string
    reasonOfficer: string
  }
}
