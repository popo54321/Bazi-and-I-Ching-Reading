// The words Bazi's Good days scorer (goodDays.ts) writes: the Chinese almanac's verdict on the day,
// the twelve double hours with their hour gods, and the person's own chart, in English. The Thai is
// in goodDaysWords.th.ts and the plain screen words in goodDaysWords.plain(.th).ts.
// src/calendar/gooddays/words.ts puts these in GoodDaysWords as its chinese part, so the text is
// exactly as before.
import { enActivity } from '../../core/almanac/almanac.ts'
import { BRANCH_INFO, type Branch, type Element, type Stem, type PillarName } from '../../core/ganzhi/index.ts'
import type { Role } from '../../calendar/purposes.ts'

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

/** The chinese part of the Good days word set (GoodDaysWords). */
export interface BaziGdWords {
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
  /** The day's almanac lines; null keeps the almanac finder's own English (rateDay.ts). */
  day: (f: ChineseDayFacts) => { reasons: string[]; warnings: string[] } | null
}

/** English for the twelve hour gods (lunar-typescript gives simplified forms). */
export const HOUR_GOD_EN: Record<string, string> = {
  青龙: 'Green Dragon', 明堂: 'Bright Hall', 金匮: 'Golden Coffer', 天德: 'Heavenly Virtue', 玉堂: 'Jade Hall', 司命: 'Life Keeper',
  天刑: 'Heavenly Punishment', 朱雀: 'Red Bird', 白虎: 'White Tiger', 天牢: 'Heavenly Prison', 玄武: 'Black Tortoise', 勾陈: 'Hooked Array',
}

const lowerActs = (terms: string[]) => terms.map(enActivity).join(', ').toLowerCase()

export const BAZI_GD_EN: BaziGdWords = {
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
}
