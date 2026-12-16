// The words the Good days scorers write: reasons, warnings, best times, slot labels and
// slot notes, for every art. The rules (scores, which case applies) stay in each art's file;
// only the wording lives here. EN is the English the scorers have always written, word for
// word; the Thai is in words.th.ts. Sentences are functions that take the facts.
import type { Lang } from '../../i18n/lang'
import { enActivity } from '../almanac'
import { BRANCH_INFO, type Branch, type Element, type Stem, type PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { THAI_GD_EN, type ThaiGdWords } from '../../arts/thai/goodDaysWords'
import { NINESTAR_GD_EN, type NineStarGdWords } from '../../arts/ninestar/goodDaysWords'
import { FLYINGSTARS_GD_EN, type FlyingStarsGdWords } from '../../arts/flyingstars/goodDaysWords'
import { NUMEROLOGY_GD_EN, type NumerologyGdWords } from '../../arts/numerology/goodDaysWords'
import { TH } from './words.th'
import { WESTERN_GD_EN, type WesternGdWords } from '../../arts/western/goodDaysWords'
import { VEDIC_GD_EN, type VedicGdWords } from '../../arts/vedic/goodDaysWords'
import { ZIWEI_GD_EN, type ZiweiGdWords } from '../../arts/ziwei/goodDaysWords'
import { SAJU_GD_EN, type SajuGdWords } from '../../arts/saju/goodDaysWords'

// ---------- Facts handed to the words ----------

/** The Chinese almanac's verdict on a day, as facts, so each language can word it. */
export interface ChineseDayFacts {
  nothing: boolean
  suits: string[]
  avoid: string[]
  yellow: boolean
  god: string
  officer: string
  officerEn: string
  officerGood: boolean | null
  /** The lucky mansion, when the day has one. */
  mansion: string | null
  person?: {
    day: Branch
    year: Branch
    clashDay: boolean
    clashYear: boolean
    verdict: 'favourable' | 'challenging' | 'mixed'
    notes: ({ kind: 'el'; what: 'stem' | 'branch'; el: Element; good: boolean } | { kind: 'clash'; with: PillarName[]; zh: string })[]
    harmony: { zh: string; detail: string }[]
    helps: Role[]
  }
}

/** Why a Chinese hour makes the best-time list. */
export interface ChineseHourWhy {
  lucky: boolean
  god: string
  fits: string[]
  el?: Element
}

export interface GoodDaysWords {
  /** "a, b, c": items inside a sentence. */
  comma: (xs: string[]) => string
  /** "a; b": separate clauses, as in a slot's note. */
  semi: (xs: string[]) => string

  chinese: {
    pathHour: (lucky: boolean, god: string) => string
    clashDay: string
    suits: (terms: string[]) => string
    avoid: (terms: string[]) => string
    nothing: string
    clashMyDay: (b: Branch) => string
    elHelps: (el: Element) => string
    elWeak: (el: Element) => string
    clashMyYear: (b: Branch) => string
    hourLabel: (stem: Stem, branch: Branch, part: -1 | 0 | 1) => string
    bestWhy: (f: ChineseHourWhy) => string[]
    best: (range: string, gz: string, why: string[]) => string
    slotsNote: (chart: boolean) => string
    dayPillar: (gz: string) => string
    /** The day's almanac lines; null keeps the almanac finder's own English (goodDays.ts). */
    day: (f: ChineseDayFacts) => { reasons: string[]; warnings: string[] } | null
  }

  thai: ThaiGdWords

  western: WesternGdWords

  japanese: NineStarGdWords

  korean: SajuGdWords

  numerology: NumerologyGdWords

  flyingstars: FlyingStarsGdWords

  ziwei: ZiweiGdWords

  vedic: VedicGdWords
}

// ---------- English ----------

/** English for the twelve hour gods (lunar-typescript gives simplified forms). */
export const HOUR_GOD_EN: Record<string, string> = {
  青龙: 'Green Dragon', 明堂: 'Bright Hall', 金匮: 'Golden Coffer', 天德: 'Heavenly Virtue', 玉堂: 'Jade Hall', 司命: 'Life Keeper',
  天刑: 'Heavenly Punishment', 朱雀: 'Red Bird', 白虎: 'White Tiger', 天牢: 'Heavenly Prison', 玄武: 'Black Tortoise', 勾陈: 'Hooked Array',
}
export { DAY_NAME } from './weekdays'
const lowerActs = (terms: string[]) => terms.map(enActivity).join(', ').toLowerCase()

export const EN: GoodDaysWords = {
  comma: (xs) => xs.join(', '),
  semi: (xs) => xs.join('; '),

  chinese: {
    pathHour: (lucky, god) => `${lucky ? 'Yellow' : 'Black'} Path hour, ${god} ${HOUR_GOD_EN[god] ?? ''}`.trim(),
    clashDay: 'clashes the day (日破)',
    suits: (terms) => `suits ${lowerActs(terms)}`,
    avoid: (terms) => `almanac says avoid ${lowerActs(terms)}`,
    nothing: 'almanac: nothing suitable',
    clashMyDay: (b) => `clashes your day branch ${b}`,
    elHelps: (el) => `${el} hour helps you`,
    elWeak: (el) => `${el} is weak for you`,
    clashMyYear: (b) => `clashes your year branch ${b}`,
    hourLabel: (stem, branch, part) => {
      const name = `${stem}${branch} ${BRANCH_INFO[branch].animal} hour`
      return part === 1 ? `${name} (late 子, counted with the next day)` : branch === '子' ? `${name} (early 子)` : name
    },
    bestWhy: (f) => [...(f.lucky ? [`Yellow Path hour (${f.god})`] : []), ...(f.fits.length ? [`suits ${f.fits.map(enActivity).join(', ')}`] : []), ...(f.el ? [`${f.el} hour helps you`] : [])],
    best: (range, gz, why) => `${range} (${gz} hour${why.length ? `: ${why.join(', ')}` : ''})`,
    slotsNote: (chart) => `The day's twelve Chinese double hours (clock time), rated by the hour god (Yellow or Black Path), the almanac's lists for each hour${chart ? ' and your Bazi chart' : ''}.`,
    dayPillar: (gz) => `Day pillar ${gz}.`,
    day: () => null,
  },

  thai: THAI_GD_EN,

  western: WESTERN_GD_EN,

  japanese: NINESTAR_GD_EN,

  korean: SAJU_GD_EN,

  numerology: NUMEROLOGY_GD_EN,

  flyingstars: FLYINGSTARS_GD_EN,

  ziwei: ZIWEI_GD_EN,

  vedic: VEDIC_GD_EN,
}

export const GOODDAYS_WORDS: Record<Lang, GoodDaysWords> = { en: EN, th: TH }

// The word set a scorer uses is chosen in wordSet.ts (gdWords), with the plain screen sets beside these.
