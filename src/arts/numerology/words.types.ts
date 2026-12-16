// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { PlainTables } from './plainTexts.types.ts'
import type { ThaiMeaning, Verdict } from './thaiTexts.ts'
import type { CheiroCompound, NumberText, YearText } from './texts.ts'

/** The core positions, as karmic debts and master numbers name them. */
export type Pos = 'lifePath' | 'expression' | 'soul' | 'personality' | 'birthday'

export type Level = 'high' | 'mid' | 'low'

export interface NumerologyWords {
  /** "a, b and c" in this language. */
  list: (xs: string[]) => string
  months: string[]
  number: Record<number, NumberText>
  /** A number's name without the master-number note ("The Pioneer"). */
  bare: (n: number) => string
  /** A number's name inside a sentence ("the Pioneer"). */
  short: (n: number) => string
  /** "11/2 (The Illuminator, master number)". */
  nm: (label: string, n: number) => string
  theme: Record<number, string>
  personalYear: Record<number, YearText>
  /** The year's theme inside a sentence. */
  yearThemeLc: (n: number) => string
  /** The first two sentences of a year's text. */
  yearTextBrief: (n: number) => string
  masterYear: Record<number, string>
  personalMonth: Record<number, string>
  daySuits: Record<number, { suits: string; avoid: string }>
  pinnacle: Record<number, string>
  challenge: Record<number, string>
  /** The challenge's name alone ("choice", "self-assertion"). */
  challengeBrief: (n: number) => string
  karmicDebt: Record<number, string>
  lesson: Record<number, string>
  lessonBullet: (n: number) => string
  /** What a missing number teaches, without the lead-in. */
  lessonBrief: (n: number) => string
  bridge: Record<number, string>
  bridgeBrief: (n: number) => string
  cheiroSingle: Record<number, string>
  cheiro: (n: number) => CheiroCompound | null
  balance: (n: number) => string
  thaiTotal: Record<number, ThaiMeaning>
  thaiPair: Record<string, { v: Verdict; text: string }>
  verdict: Record<Verdict, string>
  /** A Thai day name for this language ("Sunday (อาทิตย์)"). */
  day: (dayTh: string) => string
  pos: Record<Pos, string>
  ageRange: (from: number, to: number | null) => string
  /** "Christopher": a name part as written. */
  namePart: (part: string) => string

  core: {
    title: string
    native: string
    lifePath: (nm: string) => string
    expression: (nm: string) => string
    soul: (nm: string) => string
    personality: (nm: string) => string
    maturity: (nm: string) => string
    birthday: (label: string, day: number) => string
    attitude: (label: string) => string
    p1: string
    nameUsed: (name: string) => string
    noName: string
  }
  nameNeeded: { title: string; text: string }
  lifepath: {
    title: (label: string, name: string) => string
    native: string
    comp: (o: { month: number; monthL: string; day: number; dayL: string; year: number; yearL: string; m: number; d: number; y: number; compound: number; value?: number }) => string
    how: (comp: string) => string
    strengths: (s: string[], sh: string[]) => string
    master: (value: number, base: number, path: string) => string
  }
  expression: {
    title: (label: string, name: string) => string
    native: string
    part: (name: string, all: number, reduced?: number) => string
    how: (parts: string[], values: number[], compound: number, value?: number) => string
    masters: (names: string[], values: number[], themes: string[]) => string
  }
  soul: {
    title: (label: string, name: string) => string
    native: string
    yAuto: (ys: { name: string; vowel: boolean }[]) => string
    yFixed: (rule: 'vowel' | 'consonant') => string
    from: (parts: string[], yLine: string) => string
    feeds: (theme: string) => string
  }
  personality: {
    title: (label: string, name: string) => string
    native: string
    from: (parts: string[]) => string
  }
  interplay: {
    title: string
    road: (o: { lp: string; ex: string; kind: 'same' | 'family' | 'apart'; theme: string; family: string; gap: number; bridge: string }) => string
    inside: (o: { so: string; pe: string; same: boolean; soShort: string; peShort: string; gap: number; bridge: string }) => string
    repeated: (items: { n: number; times: number }[], themes: string[]) => string
    oneFamily: (family: string) => string
    maturity: (label: string, theme: string) => string
    noName: (lp: string, bd: string, same: boolean) => string
    masters: (items: { where: Pos; value: number }[]) => string
  }
  karmic: {
    title: string
    native: string
    debts: (items: { n: number; where: Pos }[]) => string
    noDebts: string
    lessons: (ns: number[]) => string
    noLessons: string
    passionOne: (n: number, count: number, theme: string) => string
    passionMany: (ns: number[], count: number, themes: string[]) => string
    subconscious: (n: number, level: Level) => string
  }
  details: {
    title: string
    balance: (label: string, text: string) => string
    corners: (o: { cl: string; cv: number; ct: string; kl: string; kv: number; kt: string; fv?: { l: string; v: number; t: string } }) => string
    birthday: (label: string, gift: string) => string
  }
  work: {
    title: string
    lp: (n: number, work: string, ex?: { label: string; work: string }) => string
    money: (money: string, ex?: { n: number; money: string }) => string
    no8: string
    many8: (n: number) => string
  }
  love: {
    title: string
    soulSame: (n: number) => string
    soulAdds: (n: number, love: string) => string
    personality: (n: number) => string
    family: (family: number[]) => string
  }
  wellbeing: { title: string; text: (t: string) => string }
  timing: {
    title: string
    native: string
    year: (o: { first: boolean; year: number; label: string; n: number; master?: number }) => string
    intro: string
    universal: (year: number, uy: string, para: string) => string
    month: (month: number, pm: string, text: string) => string
  }
  pinnacles: {
    title: string
    native: string
    intro: (firstEnd: number) => string
    now: (o: { age: number; chapter: number; ages: string; pL: string; pText: string; ch: number; chText: string }) => string
    next: (ages: string, pL: string, pText: string) => string
    main: (n: number, text: string) => string
    bullet: (i: number, ages: string, pL: string, theme: string, ch: number) => string
  }
  essence: {
    title: string
    native: string
    intro: (noMiddle: boolean) => string
    now: (o: { age: number; p: { l: string; v: number; from: number; to: number }; m: { l: string; v: number; from: number; to: number }; s: { l: string; v: number; from: number; to: number }; label: string; theme: string; karmic?: number }) => string
    bullet: (from: number, to: number, letters: string, label: string, theme: string) => string
  }
  minor: {
    title: string
    p1: (name: string, ex: string, so: string, pe: string) => string
    same: string
    adds: (t1: string, t2: string) => string
  }
  chaldean: {
    title: string
    native: string
    intro: string
    birth: (o: { day: number; bn: number; bnText: string; dc: number; d: number; dText: string }) => string
    name: (o: { name: string; current: boolean; total: number; compound: number; single: number; singleText: string; cc?: { symbol?: string; text: string } }) => string
    harmony: string
    clash: (bn: number, single: number) => string
    none: string
  }
  thai: {
    title: string
    native: string
    intro: string
    totals: (totals: string[], total?: number) => string
    mean: (n: number) => string
    word: (word: string, mean: string) => string
    whole: (mean: string) => string
    kalakini: (day: string, letters: string[], found: string[]) => string
    skipped: (chars: string[]) => string
    note: string
  }
  advice: {
    title: string
    soul: (n: number, advice: string) => string
    year: (year: number, todo: string) => string
    chapter: (theme: string, challenge: string) => string
    lessons: (ns: number[], briefs: string[]) => string
  }
  headline: (o: { lp: string; name: string; ex?: string; so?: string; year: number; py: string; theme: string }) => string

  plain: PlainWords
}

/** The plain-mode tables and sentences. */
export interface PlainWords extends PlainTables {
  list: (xs: string[]) => string
  /** "1, 5 or 7". */
  family: (n: number) => string
  ages: (from: number, to: number | null) => string
  agesCap: (from: number, to: number | null) => string
  /** A habit's tip inside a sentence. */
  habitTipLc: (n: number) => string
  /** A number's talent line, said after "another strength:". */
  talentLc: (n: number) => string
  bridge: (gap: number) => string
  /** A Thai name total's text with its parts joined by commas. */
  thaiText: (n: number) => string
  /** "Sunday", or "your day of birth". */
  day: (dayTh: string) => string

  core: { title: string; p1: (name: boolean) => string; p2: (lp: number, like: string, adj: string) => string; noName: string }
  nameNeeded: { title: string; p1: string; p2: string }
  lifepath: { title: string; master: (base: number) => string; strengths: (s: string, w: string) => string }
  expression: { title: string; points: (theme: string) => string }
  soul: { title: string; lacks: (need: string) => string }
  personality: { title: string; draws: (theme: string) => string }
  interplay: {
    title: string
    same: string
    family: string
    apart: (bridge: string) => string
    seenSame: string
    seenDiff: (pe: string, so: string) => string
    repeat: (shorts: string[]) => string
    maturity: (theme: string) => string
    noNameSame: string
    noNameDiff: string
    masters: string
  }
  karmic: {
    title: string
    none: string
    many: (nouns: string[]) => string
    lessons: (missing: string[]) => string
    noLessons: string
    crisis: Record<Level, string>
    passion: (crisis: string, themes: string[]) => string
  }
  details: { title: string; balance: (text: string) => string; startFinish: (t1: string, t2: string) => string; birthday: (theme: string) => string }
  work: { title: string; adds: (talent: string) => string; no8: string; many8: string }
  love: { title: string; soulSame: string; soulNeed: (need: string) => string; family: (fam: string) => string }
  wellbeing: { title: string; note: string }
  timing: { title: string; first: (year: number, gist: string, tip: string) => string; month: (master: string | undefined, text: string) => string; next: (y1: number, g1: string, y2: number, g2: string) => string }
  pinnacles: { title: string; now: (ages: string, chapter: string, lesson: string) => string; next: (ages: string, chapter: string) => string; sameLesson: string; lifelong: (lesson: string) => string }
  essence: { title: string; now: (age: number, theme: string, habit?: string) => string; shift: (age: number, theme: string) => string }
  minor: { title: string; p1: string; same: string; adds: (t1: string, t2: string) => string }
  chaldean: { title: string; birth: (old: string) => string; verdict: Record<CheiroCompound['tone'], string>; name: (current: boolean, old: string, verdict: string) => string; harmony: string; clash: string; none: string }
  thai: { title: string; p1: string; good: (text: string) => string; mixed: (text: string) => string; weak: string; beyond: string; found: (day: string) => string; clean: (day: string) => string }
  advice: { title: string; year: (year: number, tip: string) => string; chapter: (chapter: string, lesson: string) => string }
  headline: (o: { like: string; adj: string; talent?: string; year: number; gist: string }) => string
}
