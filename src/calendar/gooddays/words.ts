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
import type { Holiday, Officer } from '../../systems/saju/almanac'
import { NUMEROLOGY_GD_EN, type NumerologyGdWords } from '../../arts/numerology/goodDaysWords'
import { TH } from './words.th'
import { WESTERN_GD_EN, type WesternGdWords } from '../../arts/western/goodDaysWords'
import { VEDIC_GD_EN, type VedicGdWords } from '../../arts/vedic/goodDaysWords'
import { ZIWEI_GD_EN, type ZiweiGdWords } from '../../arts/ziwei/goodDaysWords'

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

  korean: {
    officer: (o: Officer) => string
    sonMove: (day: number) => string
    sonHouse: (day: number) => string
    sonPlain: (day: number) => string
    notSon: (day: number, dir: string) => string
    breakDemolition: (o: Officer) => string
    breakFuneral: (o: Officer) => string
    breakBlock: (o: Officer) => string
    officerAvoid: (o: Officer) => string
    officerGood: (o: Officer) => string
    goodOfficer: (o: Officer) => string
    closingOfficer: (o: Officer) => string
    clashDayRite: (gz: string, mine: Branch) => string
    clashDayBlock: (gz: string, mine: Branch) => string
    clashYear: (b: Branch, mine: Branch) => string
    samjae: (name: string) => string
    leapGood: string
    leapWedding: string
    holidayClosed: (h: Holiday) => string
    holidayFamily: (h: Holiday) => string
    holidayRite: (h: Holiday) => string
    slotsNote: (shift: number, person: boolean) => string
    god: (g: { ko: string; hanja: string; en: string; yellow: boolean }) => string
    gwiin: string
    clashDay: (b: Branch) => string
    clashMyDay: (b: Branch) => string
    clashMyYear: (b: Branch) => string
    hourLabel: (i: number, gz: string, branch: Branch, part: -1 | 0 | 1) => string
  }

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
export const SI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']
export const ANIMAL = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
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

  korean: {
    officer: (o) => `12직 ${o.ko} ${o.hanja} (${o.en})`,
    sonMove: (day) => `손 없는 날 (lunar day ${day}): the wandering spirit 손 is away, the day Koreans choose for moving (expect moving firms to be busy and dearer).`,
    sonHouse: (day) => `손 없는 날 (lunar day ${day}): no 손 about, good for work on the house.`,
    sonPlain: (day) => `손 없는 날 (lunar day ${day}).`,
    notSon: (day, dir) => `Not a 손 없는 날: on lunar day ${day} the spirit 손 is in the ${dir}, so do not move or work towards the ${dir}.`,
    breakDemolition: (o) => `${EN.korean.officer(o)}: the breaking day, avoided for almost everything but good for demolition.`,
    breakFuneral: (o) => `${EN.korean.officer(o)}: good only for demolition.`,
    breakBlock: (o) => `${EN.korean.officer(o)}: the month's breaking day, avoided for almost everything.`,
    officerAvoid: (o) => `${EN.korean.officer(o)}: avoid ${o.avoid}.`,
    officerGood: (o) => `${EN.korean.officer(o)}: good for ${o.goodFor}.`,
    goodOfficer: (o) => `${EN.korean.officer(o)} is a good officer (good for ${o.goodFor}).`,
    closingOfficer: (o) => `${EN.korean.officer(o)} is a closing officer (avoid ${o.avoid}).`,
    clashDayRite: (gz, mine) => `The day ${gz} clashes (충) with your day branch ${mine}.`,
    clashDayBlock: (gz, mine) => `The day ${gz} clashes (충) with your day branch ${mine}: avoid big personal decisions, signing or moving.`,
    clashYear: (b, mine) => `The day branch ${b} clashes (충) with your year branch ${mine} (your animal).`,
    samjae: (name) => `${name}: you are in your 삼재 (three hard years); keep big starts modest and well prepared.`,
    leapGood: '윤달 (leap month): custom holds it free of spirits’ watch, good for moving, repairs, graves and preparing burial clothes.',
    leapWedding: '윤달 (leap month): custom avoids weddings in a leap month.',
    holidayClosed: (h) => `${h.ko} ${h.en}: a public holiday in Korea, offices are closed.`,
    holidayFamily: (h) => `${h.ko} ${h.en}: a family holiday, not used for weddings or moves.`,
    holidayRite: (h) => `${h.ko} ${h.en}: a traditional day for rites.`,
    slotsNote: (shift, person) =>
      `The day's twelve 시 (double hours) by local solar time, so each starts ${Math.abs(shift)} minutes ${shift >= 0 ? 'after' : 'before'} the odd clock hour here (Korean almanacs shift them 30 minutes for Seoul), rated by 황도시 and 흑도시, the 귀인시 of the day stem and clashes${person ? ' with the day and your chart' : ' with the day'}.`,
    god: (g) => `${g.yellow ? '황도시' : '흑도시'} ${g.ko} ${g.hanja} (${g.en})`,
    gwiin: '귀인시 (nobleman hour of the day stem)',
    clashDay: (b) => `clashes the day ${b} (일파)`,
    clashMyDay: (b) => `clashes (충) your day branch ${b}`,
    clashMyYear: (b) => `clashes (충) your year branch ${b}`,
    hourLabel: (i, gz, branch, part) => {
      const name = `${SI_KO[i]}시 ${gz}時 (${ANIMAL[i]} hour)`
      return branch === '子' ? (part === 1 ? `야자시 夜子時, late ${name}` : `조자시 朝子時, early ${name}`) : name
    },
  },

  numerology: NUMEROLOGY_GD_EN,

  flyingstars: FLYINGSTARS_GD_EN,

  ziwei: ZIWEI_GD_EN,

  vedic: VEDIC_GD_EN,
}

export const GOODDAYS_WORDS: Record<Lang, GoodDaysWords> = { en: EN, th: TH }

// The word set a scorer uses is chosen in wordSet.ts (gdWords), with the plain screen sets beside these.
