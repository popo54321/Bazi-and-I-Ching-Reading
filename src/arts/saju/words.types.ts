// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Pattern } from '../bazi/pattern.ts'
import type { PillarKey } from '../bazi/pillars.ts'
import type { Structure } from '../bazi/strength.ts'
import type { Verdict } from '../bazi/flow.ts'
import type { Branch, Element, Stem, TenGod } from '../../core/ganzhi/index.ts'
import type { Yongsin } from './chart.types.ts'
import type { DaeunPillar, SeunYear } from './daeun.types.ts'
import type { FlowLink, SajuRelation } from './relations.ts'
import type { Shinsal12, ShinsalHit } from './sinsal.ts'

/** The three tests of strength, as facts. */
export interface StrengthFacts {
  monthBranch: Branch
  monthMain: Stem
  monthGroup: Structure
  dayBranch: Branch
  dayMain: Stem
  dayGroup: Structure
  deukryeong: boolean
  deukji: boolean
  deuksi: boolean | null
  deukse: { support: number; of: number; yes: boolean }
  yes: number
  percent: number
  ko: string
  hanja: string
}

export type Season = 'hot' | 'cold' | 'spring' | 'autumn'

/** How the 용신 was chosen, as facts. */
export interface YongsinFacts {
  strong: boolean
  season: Season
  dm: Stem
  month: Branch
  johuEl: Element
  /** Whether 억부 and 조후 agree: the same element, 억부's element on the 조후 list, or not at all. */
  agree: 'same' | 'list' | 'differ'
  percent: number
  /** The shared strength reading behind 억부: its favourable and unfavourable elements, in order. */
  favourable: Element[]
  unfavourable: Element[]
  /** Which case chose the 억부 element: too much 인성, too many 비겁, wealth draining, or another drain. */
  eokbuCase: 'resource' | 'companion' | 'wealth' | 'drain'
  /** 극신강 or 극신약 by the shared scheme, where some schools read a follow chart. */
  extreme: boolean
}

/** How the month branch set the chart structure, as facts. */
export interface PatternFacts {
  god: TenGod | null
  /** The month branch holds the day master's own element (建祿格 or 羊刃格). */
  own: boolean
  revealed: boolean
  stem: Stem
  monthBranch: Branch
}

export interface LuckLine {
  colour: string
  direction: string
  numbers: string
  season: string
  habit: string
}

export interface SajuWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  /** A clause made into a sentence (capital and full stop in English). */
  sentence: (x: string) => string
  /** The first letter in capitals, where the language has them. */
  cap: (x: string) => string

  ilgan: Record<Stem, { ko: string; image: string }>
  dayMaster: Record<Stem, { nature: string; strengths: string; cautions: string }>
  stemPlain: Record<Stem, { image: string; trait: string; watch: string }>
  animal: Record<Branch, string>
  groupText: Record<Structure, { heavy: string; none: string; work: string; money: string }>
  groupPlain: Record<Structure, { name: string; heavy: string; none: string; work: string; money: string }>
  godText: (g: TenGod, gender: string) => string
  /** A ten god's everyday name, for the calendar's day detail. */
  godName: Record<TenGod, string>
  /** A 12운성 stage's everyday name, shown beside the Korean in the chart table. */
  stageName: Record<string, string>
  /** "Year", "Month" and so on, under the Korean pillar names in the chart table. */
  pillarName: Record<PillarKey, string>
  stageText: Record<string, string>
  stagePlain: Record<string, string>
  shinsal12Text: Record<Shinsal12, string>
  shinsalText: Record<string, string>
  relationText: Record<string, string>
  spousePalace: Record<TenGod, string>
  elementHealth: Record<Element, string>
  elementLuck: Record<Element, LuckLine>
  elementPlain: Record<Element, { word: string; gist: string }>
  bodyPlain: Record<Element, string>
  godPlain: Record<TenGod, string>
  partnerPlain: Record<TenGod, string>
  areaPlain: Record<PillarKey, string>
  specialPlain: Record<string, string>
  twelvePlain: Record<string, string>
  tensionPlain: Record<string, string>
  verdictPlain: Record<Verdict, string>
  yearTip: Record<Verdict, string>
  chapterTip: Record<Verdict, string>
  verdictKo: Record<Verdict, string>
  /** "시주 (hour pillar)". */
  pillar: (k: PillarKey) => string
  /** "비겁 (peers)". */
  groupName: (g: Structure) => string
  energy: (e: Element) => string
  /** A colour line without its Korean note, for plain mode. */
  colourPlain: (colour: string) => string

  /** One special 신살 hit, for the detailed list and for Export. */
  shinsalLine: (h: ShinsalHit, pillars: string) => string
  /** One 세운 year, for the detailed list and for Export. */
  seunLine: (y: SeunYear, gender: string) => string
  /** A relation's characters and kind, e.g. "甲己 combine towards Earth". */
  relDetail: (r: SajuRelation) => string
  /** How a luck pillar or a year meets the chart: the English lines as built, or the facts. */
  flowRels: (relations: string[], links: FlowLink[]) => string[]

  pillars: {
    title: string
    plainTitle: string
    p1: (pillars: string) => string
    p2: (o: { char: string; ko: string; yang: boolean; el: Element; image: string; nature: string }) => string
    p3: (o: { branch: Branch; tti: string }) => string
    plain1: (image: string, nature: string) => string
    plain2: (b: Branch) => string
    noTime: string
  }
  character: {
    title: string
    plainTitle: string
    strengths: (strengths: string, cautions: string) => string
    stage: (o: { gz: string; stage: string; text: string }) => string
    groups: (o: { first: Structure; firstPct: number; second: Structure; secondPct: number }) => string
    pattern: (p: Pattern, f: PatternFacts) => string
    plainBest: (strengths: string, watch: string) => string
  }
  balance: {
    title: string
    plainTitle: string
    elements: (es: { element: Element; count: number; percent: number }[]) => string
    testsIntro: string
    tests: (reasoning: string[], f: StrengthFacts) => string[]
    saryeong: (o: { day: number; term: string; role: string; stem: string; branch: string; god: string }) => string
    plainStrong: (very: boolean) => string
    plainWeak: (very: boolean) => string
    plainBalanced: string
    plainMix: (rich: Element, light: Element) => string
  }
  yongsin: {
    title: string
    plainTitle: string
    intro: string
    eokbu: (y: Yongsin, f: YongsinFacts) => string
    johu: (y: Yongsin, f: YongsinFacts) => string
    reasoning: (y: Yongsin, f: YongsinFacts) => string[]
    summary: (y: Yongsin) => string
    plain1: (yong: Element, hui: Element) => string
    plain2: (habit: string) => string
    plain3: (gi: Element) => string
  }
  relations: {
    title: string
    plainTitle: string
    intro: string
    bullet: (r: SajuRelation, pillars: string) => string
    hub: (hub: PillarKey, others: PillarKey[]) => string
    some: (all: PillarKey[]) => string
    effects: (effects: string[]) => string
    warmAll: string
    warmSome: (ks: PillarKey[]) => string
    warmOne: (k: PillarKey) => string
  }
  shinsal: {
    title: string
    plainTitle: string
    intro: (yearChar: string, dayChar: string) => string
    carries: (pillar: string, names: string[], texts: string[]) => string
    gongmang: (o: { byDay: [string, string]; byYear: [string, string]; hits: { pillar: string; char: string; by: 'day' | 'year' }[] }) => string
    twelve: (o: { pillar: string; char: string; byYear: string; byDay: string }) => string
    plainEmpty: (ks: PillarKey[]) => string
    plainNone: string
  }
  work: {
    title: string
    plainTitle: string
    lead: (first: Structure, second: Structure) => string
    fields: (yong: Element, hui: Element) => string
    gwanin: string
    siksang: string
    noPath: string
    plain1: (g: Structure) => string
    plainFields: (e: Element) => string
    plainGwanin: string
    plainSiksang: string
    plainNoPath: (a: Structure, b: Structure) => string
  }
  money: {
    title: string
    plainTitle: string
    p1: (o: { el: Element; pct: number; at: string[] }) => string
    jaeda: string
    thin: (lead: Structure, el: Element) => string
    saving: string
    plainJaeda: string
    plainThin: (lead: Structure) => string
    plainSaving: string
  }
  love: {
    title: string
    plainTitle: string
    p1: (o: { char: string; god: TenGod }) => string
    p2: (o: { male: boolean; at: string[]; close: boolean }) => string
    dayRel: (rels: string[], tension: boolean) => string
    noDayRel: string
    peach: string
    noPeach: string
    plain1: (o: { god: TenGod; close: boolean; none: boolean }) => string
    plainFriction: string
    plainHarmony: string
    plainSettled: string
    plainCharm: string
    plainTrust: string
  }
  health: {
    title: string
    plainTitle: string
    intro: string
    excess: (els: Element[]) => string
    lack: (els: Element[]) => string
    gisin: (el: Element) => string
    plain1: (excess: Element[]) => string
    plain2: (lack: Element[]) => string
    plain3: string
  }
  daeun: {
    title: string
    plainTitle: string
    p1: (o: { forward: boolean; gender: string; yang: boolean; yearStem: string; daeunsu: number; start: { year: number; month: number; day: number } }) => string
    ages: string
    current: (o: { gz: string; start: number; end: number; verdict: Verdict }) => string
    bullet: (p: DaeunPillar, gender: string) => string
    plainIntro: string
    plainCurrent: (p: DaeunPillar) => string
    plainNext: (p: DaeunPillar, hasCurrent: boolean) => string
  }
  year: {
    title: (thisYear: boolean, year: number) => string
    plainTitle: (thisYear: boolean, year: number) => string
    p1: (s: SeunYear, gender: string) => string
    p2: (s: SeunYear) => string
    p3: (relations: string[]) => string
    p4: (o: { brings: 'yong' | 'gi' | null; y: Yongsin; verdict: Verdict }) => string
    samjae: (kind: string) => string
    plain1: (s: SeunYear) => string
    plain2: (verdict: Verdict, brings: 'yong' | 'gi' | null) => string
    plainSamjae: string
  }
  years: {
    title: string
    plainTitle: string
    p1: (o: { tti: string; branch: Branch; sam: { tti: string; branch: Branch }[] }) => string
    p2: (next: { year: number; kind: string }[]) => string
    plainGood: (years: string[]) => string
    plainNone: (count: number) => string
    plainHard: (years: string[]) => string
    plainCareful: (years: string[]) => string
  }
  advice: {
    title: string
    plainTitle: string
    elements: (yong: Element, hui: Element) => string
    colours: (yl: LuckLine, hl: LuckLine, gl: LuckLine) => string
    directions: (yl: LuckLine, hl: LuckLine) => string
    habits: (habit: string) => string
    gwimun: string
    yeokma: string
    moving: string
    plainColours: (yl: LuckLine, hl: LuckLine, gl: LuckLine) => string
    plainSeason: (yl: LuckLine) => string
    plainGwimun: string
    plainYeokma: string
  }
  headline: (o: { dayGz: string; strength: string; yong: Element; current: string | null; year: number; verdict: Verdict }) => string
  plainHeadline: (o: { image: string; trait: string; core: 'strong' | 'weak' | 'balanced'; gist: string }) => string
}
