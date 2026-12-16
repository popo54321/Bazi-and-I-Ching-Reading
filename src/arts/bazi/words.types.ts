// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Branch, Element, Stem, TenGod } from '../../core/ganzhi/index.ts'
import type { StrengthLabel, Structure } from './strength.ts'
import type { PillarKey } from './pillars.ts'
import type { Verdict } from './flow.ts'

export type SeasonState = '旺' | '相' | '休' | '囚' | '死'

export type Polarity = 'Yang' | 'Yin'

/** Why the Day Master gets its useful elements: which case of the rule applied. */
export type StrengthCase =
  | { kind: 'resource'; resource: Element; wealth: Element; output: Element; influence: Element }
  | { kind: 'companion'; dmEl: Element; influence: Element; output: Element; wealth: Element }
  | { kind: 'wealthDrain'; wealth: Element; dmEl: Element; resource: Element }
  | { kind: 'drain'; drain: Element; resource: Element; dmEl: Element }

export interface StrengthFacts {
  supportPercent: number
  branch: Branch
  seasonEl: Element
  state: SeasonState
  supports: boolean
  /** The score is near even, so the season decided. */
  close: boolean
  why: StrengthCase
  /** Very strong or very weak: some schools read a Follow chart. */
  extreme: boolean
}

export type PatternFacts =
  | { kind: 'own'; branch: Branch; zh: string; god: TenGod }
  | { kind: 'revealed'; stem: Stem; branch: Branch; zh: string; god: TenGod }
  | { kind: 'main'; stem: Stem; zh: string; god: TenGod }

/** An interaction between pillars, taken apart into facts so each language can say it. */
export interface RelFacts {
  /** e.g. 'six-combine', 'clash', 'fu-yin'. */
  kind: string
  /** The Chinese characters involved, e.g. 子丑. */
  chars: string
  /** The element it forms, if any, e.g. 'Earth' or 'Fire/Earth'. */
  element?: string
  /** The kind of punishment: ungrateful, bullying or rude. */
  sub?: string
  /** True when an outside pillar (a luck pillar or a year) makes it, not the birth chart itself. */
  outside: boolean
  /** The English detail as the analysis wrote it. */
  detail: string
}

/** The notes behind an outside pillar's outlook, for the chart's yearly table. */
export interface FlowNoteFacts {
  stem: { el: Element; tone: 'good' | 'bad' } | null
  branch: { el: Element; tone: 'good' | 'bad' } | null
  clashes: { with: PillarKey[]; rel: RelFacts }[]
}

export interface Nature {
  image: string
  trait: string
  rest: string
  gifts: string
}

export interface BaziWords {
  // ---------- Names ----------
  element: Record<Element, string>
  polarity: Record<Polarity, string>
  tenGod: Record<TenGod, string>
  /** A Ten God with its Chinese, e.g. "Direct Wealth (正财)". */
  god: (g: TenGod) => string
  animal: Record<Branch, string>
  lifeStage: Record<string, string>
  structure: Record<Structure, string>
  /** Pillar name as a label: "Year". */
  pillarCap: Record<PillarKey, string>
  strength: Record<StrengthLabel, string>
  verdict: Record<Verdict, string>
  /** "Yang Wood": a stem's polarity and element together. */
  polEl: (p: Polarity, e: Element) => string
  direction: (d: string) => string
  guaGroup: Record<'East' | 'West', string>
  starName: (zh: string) => string
  starMeaning: (zh: string) => string
  relName: (zh: string, en: string) => string
  relDetail: (r: RelFacts) => string
  palaceName: (zh: string, en: string) => string
  palaceMeaning: (zh: string, meaning: string) => string
  patternName: (god: TenGod | null, en: string) => string
  patternDetail: (p: PatternFacts) => string
  reasoning: (f: StrengthFacts) => string[]
  flowNotes: (f: FlowNoteFacts) => string[]

  // ---------- Interpretation tables ----------
  dayMaster: Record<Stem, { image: string; nature: string; strengths: string; cautions: string }>
  nature: (s: Stem) => Nature
  patternText: Record<TenGod, string>
  stemTip: Record<Stem, string>
  polarityPlain: Record<Polarity, string>
  patternPlain: Record<TenGod, string[]>
  rolePlain: Record<TenGod, { trait: string; theme: string; tip: string }>
  missingRole: Record<string, string>
  areaShort: Record<PillarKey, string>
  starPhrase: (zh: string, meaning: string) => string
  palacePhrase: (zh: string, fallback: string) => string

  self: {
    title: string
    plainTitle: string
    p1: (o: { stem: string; pinyin: string; polarity: string; element: string; cn: string; image: string; nature: string }) => string
    p2: (strengths: string, cautions: string) => string
    p3: (o: { branch: string; animal: string; stageName: string; stage: string; hidden: string[] }) => string
    plain1: (n: Nature) => string
    plain2: (polarity: string, gifts: string) => string
  }
  balance: {
    title: string
    plainTitle: string
    p1: (o: { label: StrengthLabel; pct: number; branch: string; element: string; state: SeasonState }) => string
    useful: (fav: string[], unfav: string[]) => string
    mix: (o: { mix: { e: Element; pct: number }[]; excess: Element[]; missing: Element[] }) => string
    plain1: (side: 'strong' | 'weak' | 'even', seasonSupports: boolean) => string
    plain2: (fav: Element[], unfav: Element) => string
    plain3: (side: 'strong' | 'weak' | 'even', missing: Element[]) => string
  }
  pattern: {
    title: string
    plainTitle: string
    p1: (name: string, detail: string) => string
    plainNone: string
  }
  tenGods: {
    title: string
    plainTitle: string
    intro: string
    absent: (xs: Structure[]) => string
    bullet: (g: TenGod, pct: number) => string
  }
  career: {
    title: string
    plainTitle: string
    line: Record<Structure, string>
    industries: (es: Element[]) => string
    money: (dm: Element, wealth: Element, useful: boolean) => string
    plainWork: (ks: Structure[]) => string
    plainNone: string
    plainFields: (a: Element, b: Element | undefined) => string
    plainMoney: (useful: boolean) => string
  }
  love: {
    title: string
    plainTitle: string
    spouse: (gods: TenGod[], pct: number) => string
    palace: (o: { branch: string; animal: string; element: string; tone: 'good' | 'bad' | 'none' }) => string
    dayRels: (items: string[], tension: boolean) => string
    star: (o: { zh: string; pillar: PillarKey }) => string
    plainSpouse: (pct: number) => string
    plainPalace: (tone: 'good' | 'bad' | 'none') => string
    plainHome: (tension: boolean) => string
    plainCharm: string
    plainSpace: string
  }
  health: {
    title: string
    plainTitle: string
    intro: string
    strong: (e: Element, controlled: Element) => string
    weak: (e: Element) => string
    plainStrong: (es: Element[]) => string
    plainWeak: (es: Element[]) => string
    plainEven: string
    plainNote: string
  }
  family: {
    title: string
    plainTitle: string
    intro: string
    life: Record<PillarKey, string>
    bullet: (o: { key: PillarKey; stem: string; branch: string; god: TenGod; fromBranch: boolean; tone: 'supportive' | 'demanding' | 'neutral' }) => string
    plainSplit: (areas: PillarKey[]) => string
    plainSupportive: (areas: PillarKey[]) => string
    plainDemanding: (areas: PillarKey[]) => string
  }
  stars: {
    title: string
    plainTitle: string
    count: (good: number, bad: number) => string
    void: (hits: { pillar: PillarKey; branch: string }[]) => string
    noVoid: (byDay: string) => string
    bullet: (o: { zh: string; pillar: PillarKey; branch: string }) => string
    plainCount: (good: number, bad: number, phrases: string[]) => string
    plainWatch: (phrases: string[]) => string
    plainVoid: (areas: string[]) => string
  }
  interactions: {
    title: string
    plainTitle: string
    intro: string
    bullet: (o: { zh: string; en: string; pillars: PillarKey[]; rel: RelFacts; tone: 'harmony' | 'tension' | 'mixed' }) => string
    /** Areas of life an interaction joins, "your family roots and your home life". */
    areas: (ks: PillarKey[]) => string
    plainHarmony: (a: string, b?: string) => string
    plainTension: (a: string, b?: string) => string
    plainBoth: string
    plainTensionOnly: string
    plainHarmonyOnly: string
  }
  luck: {
    title: string
    plainTitle: string
    run: (forward: boolean, year: number) => string
    now: (start: number, end: number) => string
    next: (start: number, end: number) => string
    flow: (o: { label: string; stem: string; branch: string; sEl: Element; bEl: Element; verdict: Verdict; rels: { rel: RelFacts; with: PillarKey[] }[]; themes: string[] }) => string
    theme: (g: TenGod, female: boolean) => string
    range: (start: number, end: number, gz?: string) => string
    best: (ranges: string[]) => string
    plainThemes: (gods: TenGod[], romance: boolean) => string
    plainNow: (o: { start: number; end: number; verdict: Verdict; themes: string }) => string
    plainNext: (o: { first: boolean; start: number; verdict: Verdict; themes: string }) => string
    plainBest: (ranges: string[]) => string
    plainNone: string
  }
  years: {
    title: string
    plainTitle: string
    label: (y: number) => string
    plain: (o: { y: number; verdict: Verdict; themes: string; tip: string }) => string
  }
  advice: {
    title: string
    plainTitle: string
    intro: string
    colours: (es: Element[]) => string
    directions: (es: Element[], gua?: { number: number; trigram: string; group: 'East' | 'West'; best: string }) => string
    numbers: (es: Element[]) => string
    habits: (es: Element[]) => string
    avoid: (es: Element[]) => string
    people: (es: Element[]) => string
    plainColours: (fav: Element[], unfav: Element) => string
    plainHabits: (fav: Element[]) => string
    plainLucky: (fav: Element[]) => string
  }
  palaces: {
    title: string
    plainTitle: string
    intro: string
    bullet: (o: { zh: string; en: string; pillar: string; naYin: string; meaning: string }) => string
    plainIntro: (phrases: string[]) => string
    plainGood: (phrases: string[]) => string
    plainCare: (phrases: string[]) => string
  }
  /** The note under the strength card in the chart display. */
  strengthNote: string
  /** A note from the chart engine (birth time unknown and the like), in this language. */
  engineNote: (n: string) => string
  headline: (o: { stem: string; element: Element; label: StrengthLabel; pattern: string; fav: Element[] }) => string
  plainHeadline: (n: Nature, fav: Element[]) => string
}
