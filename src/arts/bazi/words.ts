// Every word of the Bazi reading and the Bazi chart display, kept apart from
// the rules in reading.ts. English is here; Thai is in words.th.ts
// with the same shape. The code picks one set with pick(BAZI_WORDS, lang).
// The English tables stay in texts.ts, plain.ts, strength.ts and stars.ts,
// and EN points at them, so other code that imports them keeps working.
import type { Lang } from '../../i18n/lang'
import { LIFE_STAGE_EN } from '../../chart/engine/chart'
import { BRANCH_INFO, TEN_GOD_EN, type Branch, type Element, type Stem, type TenGod } from '../../core/ganzhi'
import { STAR_INFO } from './stars'
import { STRENGTH_NOTE, type StrengthLabel, type Structure } from './strength'
import type { PillarKey } from './pillars'
import type { Verdict } from './flow'
import { DAY_MASTER, ELEMENT_LIFE, PATTERN_TEXT, TEN_GOD_THEME, VERDICT_TEXT } from './texts'
import {
  AREA_PLAIN, AREA_SHORT, ELEMENT_PLAIN, MISSING_ROLE_PLAIN, PATTERN_PLAIN, POLARITY_PLAIN, ROLE_PLAIN, STAR_PLAIN, PALACE_PLAIN, STEM_TIP, VERDICT_PLAIN, WORK_PLAIN,
  alsoList, cap, flatList, plural, selfNature,
} from './plain'
import { andList as list } from '../../core/text'
import { TH } from './words.th'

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

const semi = (xs: string[]) => xs.join('; ')
const firstItems = (s: string, n: number) => list(s.split(/, | and /).slice(0, n))
const elx = (e: Element) => `${e} (${ELEMENT_PLAIN[e].means})`
const god = (g: TenGod) => `${TEN_GOD_EN[g]} (${g})`
const PILLAR_LIFE: Record<PillarKey, string> = {
  year: 'ancestors, early childhood and how the wider world sees you',
  month: 'parents, siblings, career setting and your twenties to thirties',
  day: 'yourself and your spouse',
  hour: 'children, students, your ideas and later life',
}
const SEASON_STATE: Record<SeasonState, string> = { 旺: 'in command', 相: 'being fed', 休: 'resting', 囚: 'held back', 死: 'at its weakest' }
const id = <K extends string>(ks: readonly K[]) => Object.fromEntries(ks.map((k) => [k, k])) as Record<K, K>

const period = (g: TenGod, female: boolean) =>
  female ? TEN_GOD_THEME[g].period.replace(/ For men,[^.]*\./g, '') : TEN_GOD_THEME[g].period.replace(/ For women,[^.]*\./g, '')

export const EN: BaziWords = {
  element: id(['Wood', 'Fire', 'Earth', 'Metal', 'Water'] as const),
  polarity: id(['Yang', 'Yin'] as const),
  tenGod: TEN_GOD_EN,
  god,
  animal: Object.fromEntries(Object.entries(BRANCH_INFO).map(([b, i]) => [b, i.animal])) as Record<Branch, string>,
  lifeStage: LIFE_STAGE_EN,
  structure: id(['Companion', 'Output', 'Wealth', 'Influence', 'Resource'] as const),
  pillarCap: { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' },
  strength: id(['Very strong', 'Strong', 'Balanced', 'Weak', 'Very weak'] as const),
  verdict: id(['favourable', 'mixed', 'challenging'] as const),
  polEl: (p, e) => `${p} ${e}`,
  direction: (d) => d,
  guaGroup: { East: 'East', West: 'West' },
  starName: (zh) => STAR_INFO[zh]?.en ?? zh,
  starMeaning: (zh) => STAR_INFO[zh]?.meaning ?? '',
  relName: (_zh, en) => en,
  relDetail: (r) => r.detail,
  palaceName: (_zh, en) => en,
  palaceMeaning: (_zh, meaning) => meaning,
  patternName: (_g, en) => en,
  patternDetail: (p) =>
    p.kind === 'own'
      ? `The month branch ${p.branch} holds the Day Master's own element, so the pattern is ${p.zh}.`
      : p.kind === 'revealed'
        ? `${p.stem} in the month branch ${p.branch} is revealed as a stem, so the chart takes the ${TEN_GOD_EN[p.god]} pattern (${p.zh}).`
        : `No month-branch stem is revealed, so the main qi ${p.stem} gives the ${TEN_GOD_EN[p.god]} pattern (${p.zh}).`,
  reasoning: (f) => {
    const out = [
      `Supporting points (Companion and Resource) are ${f.supportPercent}% of the chart.`,
      `The month branch ${f.branch} is ${f.seasonEl}, so the Day Master is ${f.state} in its season${f.supports ? ' (supported)' : ' (not supported)'}.`,
    ]
    if (f.close) out.push('The score is close to even, so the season decides the call.')
    const c = f.why
    if (c.kind === 'resource') out.push(`Resource (${c.resource}) is the main source of strength, so ${c.wealth} (Wealth) to control it comes first, then ${c.output} (Output) to release it. ${c.influence} would feed the ${c.resource}, so it counts against.`)
    else if (c.kind === 'companion') out.push(`Companions (${c.dmEl}) are the main source of strength, so ${c.influence} (Influence) to discipline them comes first, then ${c.output} and ${c.wealth}.`)
    else if (c.kind === 'wealthDrain') out.push(`Wealth (${c.wealth}) is the heaviest drain, so Companions (${c.dmEl}) to share the load come first, then ${c.resource}.`)
    else out.push(`${c.drain} is the heaviest drain, so Resource (${c.resource}) to support the Day Master comes first, then ${c.dmEl}.`)
    if (f.extreme) out.push('At this extreme some schools read a Follow (從格) chart, which reverses the favourable elements. Treat the list as a first guide.')
    return out
  },
  flowNotes: (f) => [
    ...(f.stem ? [`Stem ${f.stem.el} is ${f.stem.tone === 'good' ? 'favourable' : 'unfavourable'}`] : []),
    ...(f.branch ? [`Branch ${f.branch.el} is ${f.branch.tone === 'good' ? 'favourable' : 'unfavourable'}`] : []),
    ...f.clashes.map((c) => `clashes your ${c.with.join(' and ')} branch (${c.rel.detail})`),
  ],

  dayMaster: DAY_MASTER,
  nature: selfNature,
  patternText: PATTERN_TEXT,
  stemTip: STEM_TIP,
  polarityPlain: POLARITY_PLAIN,
  patternPlain: PATTERN_PLAIN,
  rolePlain: ROLE_PLAIN,
  missingRole: MISSING_ROLE_PLAIN,
  areaShort: AREA_SHORT,
  starPhrase: (zh, meaning) => STAR_PLAIN[zh] ?? meaning.replace(/[.\s]+$/, '').toLowerCase(),
  palacePhrase: (zh, fallback) => PALACE_PLAIN[zh] ?? fallback.toLowerCase(),

  self: {
    title: 'Who you are',
    plainTitle: 'Your core nature',
    p1: (o) => `Your Day Master is ${o.stem} ${o.pinyin}, ${o.polarity} ${o.element} (${o.cn}), the image of ${o.image}. ${o.nature}`,
    p2: (strengths, cautions) => `Strengths: ${strengths} Watch for: ${cautions}`,
    p3: (o) => `You sit on ${o.branch} (${o.animal}), in the "${o.stageName}" stage (${o.stage}). The day branch is your spouse palace and your inner self; its hidden stems, ${list(o.hidden)}, show what you keep close.`,
    plain1: (n) => `At heart you are like ${n.image}: ${n.trait}.${n.rest ? ` ${n.rest}` : ''}`,
    plain2: (polarity, gifts) => `${polarity} Your gifts are ${gifts}.`,
  },
  balance: {
    title: 'Balance and useful elements',
    plainTitle: 'What gives you energy',
    p1: (o) => `Your Day Master is ${o.label.toLowerCase()}: ${o.pct}% of the chart supports it. Born in ${o.branch} month, ${o.element} is ${SEASON_STATE[o.state]} (${o.state}).`,
    useful: (fav, unfav) => `Useful elements: ${list(fav)}. Elements to go easy on: ${list(unfav)}.`,
    mix: (o) =>
      `Element mix: ${o.mix.map((e) => `${e.e} ${e.pct}%`).join(', ')}.${o.excess.length ? ` ${list(o.excess)} dominates.` : ''}${o.missing.length ? ` ${list(o.missing)} is absent, so it arrives only through luck pillars and years, and those times bring its themes in strongly.` : ''}`,
    plain1: (side, sup) =>
      `${side === 'strong' ? 'You have plenty of your own energy and drive.' : side === 'weak' ? 'Your own energy runs on the lighter side.' : 'Your energy is fairly even.'} ${sup ? 'You were also born at a time of year that backs you up.' : 'You were also born at a time of year that asks more of you.'}`,
    plain2: (fav, unfav) => `What helps you most: ${list(fav.map(elx))}. Go lighter on ${elx(unfav)}.`,
    plain3: (side, missing) =>
      [
        side === 'strong'
          ? 'So give that energy somewhere to go: work, challenges and people to help.'
          : side === 'weak'
            ? 'So lean on backup: good people, rest, and learning before big pushes.'
            : 'So keep a steady rhythm and avoid extremes.',
        missing.length ? `You have no ${list(missing.map(elx))} at all, so years that bring it can feel like big new chapters.` : '',
      ].filter(Boolean).join(' '),
  },
  pattern: {
    title: 'Chart structure',
    plainTitle: 'How your life tends to work',
    p1: (name, detail) => `${name}. ${detail}`,
    plainNone: 'Your life does not follow one fixed shape, so you can adapt to many kinds of path.',
  },
  tenGods: {
    title: 'Your Ten Gods profile',
    plainTitle: 'What drives you',
    intro: 'The Ten Gods describe the roles in your life: friends, output, money, authority and support. The strongest ones shape your character most.',
    absent: (xs) =>
      `Absent in your chart: ${list(xs)}. ${xs.includes('Wealth') ? 'Wealth that is not in the chart is earned through effort and timing rather than coming easily. ' : ''}${xs.includes('Influence') ? 'Without Influence, you prefer freedom to hierarchy and must build your own discipline. ' : ''}${xs.includes('Output') ? 'Without Output, put ideas into concrete form on purpose. ' : ''}${xs.includes('Resource') ? 'Without Resource, you learn by doing and rely on yourself more than on mentors. ' : ''}${xs.includes('Companion') ? 'Without Companions, you work best with a few trusted partners. ' : ''}`.trim(),
    bullet: (g, pct) => `${god(g)}, ${pct}%: ${TEN_GOD_THEME[g].natal}`,
  },
  career: {
    title: 'Career and wealth',
    plainTitle: 'Work and money',
    line: {
      Influence: 'Strong Influence: structured organisations, management, public service and roles with clear rank suit you.',
      Output: 'Strong Output: creative, technical, teaching or performing work where your skills are visible.',
      Wealth: 'Strong Wealth: business, sales, finance and anything with clear targets and rewards.',
      Resource: 'Strong Resource: education, advisory, research, health care and work backed by credentials.',
      Companion: 'Strong Companion: partnerships, self-employment and peer networks, though shared money needs clear rules.',
    },
    industries: (es) => `Industries that carry your useful elements: ${es.map((e) => `${e}: ${ELEMENT_LIFE[e].work}`).join('. ')}.`,
    money: (dm, wealth, useful) =>
      `Money is ${dm} controlling ${wealth}. ${useful ? 'Wealth is a useful element for you, so chasing money and responsibility tends to go well.' : 'Wealth is not your useful element, so build skills and support first and let money follow; do not over-reach.'}`,
    plainWork: (ks) => `Work that suits you: ${alsoList(ks.map((k) => WORK_PLAIN[k]), ', or ')}.`,
    plainNone: 'No single kind of work dominates your chart, so you can choose by interest.',
    plainFields: (a, b) => `Fields that carry the energy you need include ${firstItems(ELEMENT_LIFE[a].work, 3)}${b ? `, or ${firstItems(ELEMENT_LIFE[b].work, 2)}` : ''}.`,
    plainMoney: (useful) =>
      useful
        ? 'Chasing money and responsibility tends to go well for you, so aim for the bigger role when it comes.'
        : 'Money comes best as a result of skill, so build your skills and support first and let the pay follow.',
  },
  love: {
    title: 'Love and relationships',
    plainTitle: 'Love and partners',
    spouse: (gods, pct) =>
      `Your spouse star is ${list(gods.map(god))}, which makes up ${Math.round(pct)}% of the chart. ${pct === 0 ? 'It is hidden from view, so relationships often come through timing: watch the years and luck pillars that bring it.' : pct >= 20 ? 'It is prominent, so partners play a big part in your life and you may meet several strong candidates.' : 'It is present in moderate amounts, which suits a steady partnership.'}`,
    palace: (o) =>
      `Your spouse palace is ${o.branch} ${o.animal}, ${o.element}. ${o.tone === 'good' ? 'Its element is useful to you, a sign of a supportive partner.' : o.tone === 'bad' ? 'Its element is not one of your useful elements, so give and take in the relationship matters.' : ''}`,
    dayRels: (items, tension) =>
      `Your day branch is involved in: ${list(items)}. ${tension ? 'Tension on the spouse palace asks for patience and clear communication at home.' : 'Harmony on the spouse palace is a good sign for partnership.'}`,
    star: (o) => `${STAR_INFO[o.zh].en} ${o.zh} in the ${o.pillar} pillar: ${STAR_INFO[o.zh].meaning}`,
    plainSpouse: (pct) =>
      pct === 0
        ? 'Love often comes with the right timing, so stay open in the years that bring it.'
        : pct >= 20
          ? 'Partners play a big part in your life, and you may meet several strong matches.'
          : 'Your chart suits a steady, settled partnership.',
    plainPalace: (tone) => (tone === 'good' ? 'Your closest relationship tends to back you up.' : tone === 'bad' ? 'Your closest relationship works best with real give and take.' : ''),
    plainHome: (tension) => (tension ? 'Home life asks for patience and clear, calm talk.' : 'There is natural harmony at home.'),
    plainCharm: 'You also have natural charm, which draws people to you.',
    plainSpace: 'You value your own space, so closeness takes some conscious effort.',
  },
  health: {
    title: 'Health tendencies',
    plainTitle: 'Looking after yourself',
    intro: 'Traditional Chinese medicine links each element to organs. Elements that are very strong or very weak in the chart point to systems to look after. This is tradition, not medical advice.',
    strong: (e, c) => `${e} is very strong: look after the ${ELEMENT_LIFE[e].organs}, and also the organs of ${c}, which ${e} presses on (${ELEMENT_LIFE[c].organs}).`,
    weak: (e) => `${e} is weak: support the ${ELEMENT_LIFE[e].organs}.`,
    plainStrong: (es) => {
      const label = (e: Element) => (es.length > 1 ? `${e} (${ELEMENT_PLAIN[e].short})` : elx(e))
      return `Your chart leans heavily on ${list(es.map(label))}. Tradition links this to your ${list(es.map((e) => firstItems(ELEMENT_LIFE[e].organs, es.length > 1 ? 1 : 2)))}, so give them some care.`
    },
    plainWeak: (es) => {
      const label = (e: Element) => (es.length > 1 ? `${e} (${ELEMENT_PLAIN[e].short})` : elx(e))
      return `${cap(list(es.map(label)))} ${es.length > 1 ? 'are' : 'is'} thin in your chart, so tradition suggests extra care for your ${list(es.map((e) => firstItems(ELEMENT_LIFE[e].organs, es.length > 1 ? 1 : 2)))}.`
    },
    plainEven: 'Your chart is fairly even, so no part of the body stands out.',
    plainNote: 'This is tradition, not medical advice. Steady habits and regular check-ups matter most.',
  },
  family: {
    title: 'Family and the stages of life',
    plainTitle: 'Family and the stages of life',
    intro: 'Each pillar stands for a part of life. The Ten God on each pillar colours that area.',
    life: PILLAR_LIFE,
    bullet: (o) => {
      const short = TEN_GOD_THEME[o.god].short
      return `${o.key[0].toUpperCase() + o.key.slice(1)} pillar ${o.stem}${o.branch}, ${PILLAR_LIFE[o.key]}: ${god(o.god)}${o.fromBranch ? ' (from the branch)' : ''}, ${o.tone}. ${short[0].toUpperCase() + short.slice(1)} mark this area.`
    },
    plainSplit: (areas) => `Your reading splits life into ${areas.length} parts: ${list(areas.map((k) => AREA_PLAIN[k]))}.`,
    plainSupportive: (areas) => (areas.length ? `The most supportive: ${list(areas.map((k) => AREA_PLAIN[k]))}.` : 'None of these parts is a free ride, but steady effort pays off in each.'),
    plainDemanding: (areas) =>
      areas.length ? `${cap(list(areas.map((k) => AREA_PLAIN[k])))} ${areas.length > 1 ? 'ask' : 'asks'} more of you, and that is where you grow most.` : 'None of them is especially hard going.',
  },
  stars: {
    title: 'Symbolic stars',
    plainTitle: 'Lucky signs and things to watch',
    count: (good, bad) => `You have ${good} helpful stars and ${bad} to handle with care. Stars add detail; they never outweigh the balance of elements.`,
    void: (hits) => `Void (空亡) falls on your ${list(hits.map((h) => `${h.pillar} pillar (${h.branch})`))}. What that pillar stands for can feel empty or delayed until a year or luck pillar fills it.`,
    noVoid: (byDay) => `No natal pillar falls in the Void (空亡 ${byDay}).`,
    bullet: (o) => `${STAR_INFO[o.zh].en} ${o.zh}, ${o.pillar} pillar (${o.branch}): ${STAR_INFO[o.zh].meaning}`,
    plainCount: (good, bad, phrases) =>
      `You have ${plural(good, 'helpful sign', 'helpful signs')} and ${bad} to handle with care.${phrases.length ? ` The helpful ones point to ${alsoList(phrases, ', plus ')}.` : ''} These add detail, but they never outweigh the big picture.`,
    plainWatch: (phrases) => `To watch: ${alsoList(phrases, ', plus ')}.`,
    plainVoid: (areas) => `${cap(list(areas))} may feel slow or empty for a while, until the right year fills the gap.`,
  },
  interactions: {
    title: 'Combinations and clashes in your chart',
    plainTitle: 'Where life flows and where it rubs',
    intro: 'These show built-in harmony and friction between areas of life.',
    bullet: (o) =>
      `${o.en} ${o.zh}, ${list(o.pillars.map((k) => `${k}`))} pillars: ${o.rel.detail}. ${o.tone === 'harmony' ? 'Cooperation between these areas.' : o.tone === 'tension' ? 'Friction or change between these areas.' : 'Mixed effects.'}`,
    areas: (ks) => list(ks.map((k) => AREA_SHORT[k])),
    plainHarmony: (a, b) => `${cap(a)} pull together nicely.${b ? ` So do ${b}.` : ''}`,
    plainTension: (a, b) => `There is some friction between ${a}, so expect change there and stay flexible.${b ? ` The same goes for ${b}.` : ''}`,
    plainBoth: 'Lean on the easy parts when the rough ones flare up.',
    plainTensionOnly: 'Friction is not bad luck. It is where things move and grow.',
    plainHarmonyOnly: 'Make the most of the parts of your life that work well together.',
  },
  luck: {
    title: 'Ten-year luck',
    plainTitle: 'Your current ten-year chapter',
    run: (forward, year) => `Your luck pillars run ${forward ? 'forwards' : 'backwards'} in ten-year steps from ${year}.`,
    now: (a, b) => `Now, ${a} to ${b}, the luck pillar`,
    next: (a, b) => `Next, ${a} to ${b},`,
    flow: (o) => {
      const rel = o.rels.length ? ` Interactions: ${semi(o.rels.map((r) => `${r.rel.detail} (your ${r.with.join(' and ')} pillar)`))}.` : ''
      return `${o.label} ${o.stem}${o.branch} (${o.sEl} over ${o.bEl}) ${VERDICT_TEXT[o.verdict]}${rel} Themes: ${o.themes.join(' ')}`
    },
    theme: (g, female) => `${god(g)}: ${period(g, female)}`,
    range: (a, b, gz) => `${a} to ${b}${gz ? ` (${gz})` : ''}`,
    best: (ranges) => `Your strongest decades: ${list(ranges)}.`,
    plainThemes: (gods, romance) => {
      const themes = alsoList(gods.map((g) => ROLE_PLAIN[g].theme))
      return romance ? `${themes}, and perhaps romance` : themes
    },
    plainNow: (o) => `From ${o.start} to ${o.end} you are in a ${VERDICT_PLAIN[o.verdict].stretch} ten-year stretch. It brings ${o.themes}. ${VERDICT_PLAIN[o.verdict].tip}`,
    plainNext: (o) => `${o.first ? 'Your first ten-year stretch' : 'The next stretch'}, from ${o.start}, looks ${VERDICT_PLAIN[o.verdict].stretch}, with ${o.themes}.`,
    plainBest: (ranges) => `Your strongest stretches: ${list(ranges)}.`,
    plainNone: 'No single decade stands out as easy, so steady effort counts most.',
  },
  years: {
    title: 'The years ahead',
    plainTitle: 'The next three years',
    label: (y) => `${y}, the year`,
    plain: (o) => `${o.y} looks like ${VERDICT_PLAIN[o.verdict].year}. Expect ${o.themes}. ${o.tip}`,
  },
  advice: {
    title: 'Practical advice',
    plainTitle: 'Small things that help',
    intro: 'Bring more of your useful elements into daily life, and less of the others.',
    colours: (es) => `Colours: ${semi(es.map((e) => ELEMENT_LIFE[e].colours))}.`,
    directions: (es, g) =>
      `Directions to face or travel: ${list(es.map((e) => ELEMENT_LIFE[e].direction))}${g ? `. Your Ming Gua is ${g.number} ${g.trigram} (${g.group} group): your best direction is ${g.best}` : ''}.`,
    numbers: (es) => `Numbers: ${semi(es.map((e) => ELEMENT_LIFE[e].numbers))}.`,
    habits: (es) => `Habits: ${semi(es.map((e) => ELEMENT_LIFE[e].habits))}.`,
    avoid: (es) => `Go easy on these as main colours: ${semi(es.map((e) => ELEMENT_LIFE[e].colours))}.`,
    people: (es) => `Helpful people: those whose Day Master or birth year element is ${list(es)}.`,
    plainColours: (fav, unfav) => `Colours that suit you: ${fav.map((e) => ELEMENT_LIFE[e].colours).join(', or ')}. Go easy on ${ELEMENT_LIFE[unfav].colours} as your main colours.`,
    plainHabits: (fav) => `Habits that help: ${ELEMENT_LIFE[fav[0]].habits}${fav[1] ? `, plus ${ELEMENT_LIFE[fav[1]].habits}` : ''}.`,
    plainLucky: (fav) => `Lucky directions: ${flatList(fav.map((e) => ELEMENT_LIFE[e].direction))}. Lucky numbers: ${flatList(fav.map((e) => ELEMENT_LIFE[e].numbers))}.`,
  },
  palaces: {
    title: 'Hidden palaces',
    plainTitle: 'Deeper layers',
    intro: 'These secondary pillars add detail to the main chart.',
    bullet: (o) => `${o.en} ${o.zh} ${o.pillar} (${o.naYin}): ${o.meaning}`,
    plainIntro: (phrases) => `A few extra layers add detail to the main reading, such as ${list(phrases)}.`,
    plainGood: (phrases) => `Sources of strength: ${list(phrases)}.`,
    plainCare: (phrases) => `Treat gently: ${list(phrases)}.`,
  },
  strengthNote: STRENGTH_NOTE,
  engineNote: (n) => n,
  headline: (o) => `${o.stem} ${o.element} Day Master, ${o.label.toLowerCase()}, ${o.pattern}. Useful elements: ${list(o.fav)}.`,
  plainHeadline: (n, fav) => `Like ${n.image}, you are ${n.trait}, and life goes best with more ${list(fav.map((e) => ELEMENT_PLAIN[e].short))} in it.`,
}

export const BAZI_WORDS: Record<Lang, BaziWords> = { en: EN, th: TH }
