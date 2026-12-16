// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Pattern } from './patterns.ts'
import type { PlainStar } from './plainTexts.ts'
import type { AuxText, MainStarText, PalaceText } from './texts.ts'
import type { Bureau, PalaceName, ZiweiNote } from './chart.ts'
import type { Brightness, Hua, MainStar } from './stars.ts'
import type { DayReason } from './flow.ts'

/** A lunar date, as the chart input holds it. */
export interface LunarFacts {
  yearStem: string
  yearBranch: string
  month: number
  day: number
  isLeap: boolean
}

export interface ZiweiWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  mainStar: Record<MainStar, MainStarText>
  /** The first of a star's strengths, for the advice section. */
  strengthBrief: Record<MainStar, string>
  pair: Record<string, string>
  aux: Record<string, AuxText>
  minor: Record<string, string>
  bright: Record<Brightness, string>
  hua: Record<Hua, { en: string; short: string; text: string }>
  palace: Record<PalaceName, PalaceText>
  bureau: Record<Bureau['n'], string>
  plainStar: Record<MainStar, PlainStar>
  plainArea: Record<PalaceName, { area: string; short: string }>
  plainIn: (star: MainStar, palace: PalaceName) => string
  plainBody: Partial<Record<PalaceName, string>>
  plainGood: (p: PalaceName) => string
  plainCare: (p: PalaceName) => string
  plainPeriod: (p: PalaceName) => string
  plainPattern: (p: Pattern) => string
  patternName: (p: Pattern) => string
  patternText: (p: Pattern) => string
  auxPlain: Record<string, string>
  bodyTheme: Partial<Record<PalaceName, string>>
  note: (n: ZiweiNote) => string
  dayReason: (r: DayReason) => string
  lunarText: (l: LunarFacts) => string
  /** "15 February 2026". */
  date: (day: number, month: number, year: number) => string
  /** "1994 to 2003". */
  years: (from: number, to: number) => string
  schoolNote: string

  /** "命宮 Life palace", the palace's full label. */
  palaceLabel: (p: PalaceName) => string
  /** "遷移 palace", a short reference. */
  palaceRef: (p: PalaceName) => string
  brightNote: (kind: 'strong' | 'weak', bright: string) => string
  /** "a natural leader", or "a mix of a natural leader and a steady, reliable keeper". */
  who: (likes: string[]) => string
  gifts: (g: string[]) => string
  areaNone: string
  luckyPlain: string

  palaceP: {
    head: (label: string, gz: string, theme: string) => string
    star: (label: string, bright: string | undefined, text: string, note: string) => string
    borrowed: (opp: PalaceName, lines: string[]) => string
    auxItem: (name: string, en: string, text: string) => string
    helpful: (items: string[]) => string
    testing: (items: string[]) => string
    hua: (name: string, hua: Hua, en: string, text: string) => string
    minorItem: (name: string, text: string) => string
    minor: (items: string[]) => string
    body: string
  }
  core: {
    title: string
    plainTitle: string
    p1: (o: { lunar?: string; hour: string; gz: string; bodyBranch: string; body: PalaceName; bureau: string; bureauEn: string; ziweiBranch: string; n: number }) => string
    p2: string
    plain1: string
    plain2: (who: string, later: string) => string
    laterSame: string
    later: (area: string) => string
    plain3: (o: { year: number; began: boolean; notes: boolean }) => string
  }
  life: {
    title: string
    plainTitle: string
    empty: (o: { gz: string; oppLabel: string; oppBranch: string; stars: string[] }) => string
    holds: (gz: string, items: string[]) => string
    star: (o: { label: string; gloss: string; nature: string; strengths: string; watch: string; note: string }) => string
    auxItem: (name: string, en: string, text: string) => string
    aux: (items: string[]) => string
    facing: (name: PalaceName, mains: string[]) => string
    trines: (facing: string[]) => string
    rulers: (ming: string, shen: string) => string
    plain1: (o: { who: string; nature?: string; borrowed: boolean }) => string
    plain2: (o: { gifts: string; watch?: string; tone: 'strong' | 'weak' | null }) => string
  }
  body: {
    title: string
    plainTitle: string
    themeFallback: (p: PalaceName) => string
    sameLine: string
    plain1: (pull: string) => string
    plainFallback: (area: string) => string
  }
  palaces: {
    title: string
    plainTitle: string
    strong: (a0: string, a1: string | undefined, line: string) => string
    noStrong: string
    hard: (area: string, care: string) => string
    noHard: string
    loveWork: (love: string, work: string) => string
  }
  sihua: {
    title: string
    plainTitle: string
    intro: (stem: string) => string
    line: (o: { hua: Hua; en: string; star: string; label: string; text: string; general: string }) => string
    together: (lu: PalaceName, ji: PalaceName) => string
    plain1: (area: string, good: string) => string
    plain2: (a1: string, a2: string) => string
    plain3: (area: string, care: string) => string
  }
  patterns: {
    title: string
    plainTitle: string
    intro: string
    none: string
    bullet: (name: string, en: string, text: string) => string
    weakened: (harsh: string[]) => string
    plainCount: (n: number) => string
    plainWeakened: string
    plainNone: string
  }
  decade: {
    title: string
    plainTitle: string
    childTitle: string
    childPlainTitle: string
    next: string
    tone: (items: string[]) => string
    toneEmpty: (opp: PalaceName) => string
    outside: string
    p1: (o: { start: number; end: number; years: string; label: string; gz: string; period: string; tone: string }) => string
    p2: (o: { stem: string; luStar: string; luWhere: string; luText: string; jiStar: string; jiWhere: string; jiText: string }) => string
    plain1: (o: { years: string; period: string; gift?: string }) => string
    plain2: (lu?: string, ji?: string) => string
    plainNext: (year: number, period: string) => string
    child: (n: number, p: PalaceName) => string
    childPlain: (year: number, area: string) => string
  }
  year: {
    title: (thisYear: boolean, gz: string) => string
    plainTitle: (thisYear: boolean) => string
    p1: (o: { gz: string; start: string; end: string; age: number; label: string; branch: string; period: string; stars: string[]; colour: string }) => string
    huaItem: (hua: Hua, star: string, p: PalaceName, text: string) => string
    hua: (stem: string, items: string[]) => string
    minor: (label: string, period: string) => string
    inDecade: (childhood: boolean, p: PalaceName) => string
    plain1: (o: { start: string; end: string; period: string; tone: 'favourable' | 'challenging' | 'mixed' }) => string
    plain2: (lu: string, ji: string, care: string) => string
    plainMinor: (area: string) => string
  }
  advice: {
    title: string
    plainTitle: string
    buildItem: (name: string, brief: string) => string
    build: (items: string[]) => string
    luck: (p: PalaceName, theme: string) => string
    lesson: (p: PalaceName, theme: string) => string
    note: string
    plain1: (gifts: string) => string
    plain2: (lu: string, ji: string) => string
    plain3: (tip?: string) => string
  }
  headline: (o: { branch: string; stars: string; borrowed: boolean; bureau: string; body: PalaceName }) => string
  plainHeadline: (o: { borrowed: boolean; who: string; body: PalaceName }) => string
}
