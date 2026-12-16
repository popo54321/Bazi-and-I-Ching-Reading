// The words the Good days scorers write: reasons, warnings, best times, slot labels and
// slot notes, for every art. The rules (scores, which case applies) stay in each art's file;
// only the wording lives here. EN is the English the scorers have always written, word for
// word; the Thai is in words.th.ts. Sentences are functions that take the facts.
import type { Lang } from '../../i18n/lang'
import { enActivity } from '../almanac'
import { BRANCH_INFO, type Branch, type Element, type Stem, type PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { THAI_GD_EN, type ThaiGdWords } from '../../arts/thai/goodDaysWords'
import { PALACE_EN, STARS, type Palace, type Star } from '../../core/luoshu'
import { NINESTAR_GD_EN, type NineStarGdWords } from '../../arts/ninestar/goodDaysWords'
import type { Holiday, Officer } from '../../systems/saju/almanac'
import { NUMEROLOGY_GD_EN, type NumerologyGdWords } from '../../arts/numerology/goodDaysWords'
import { PALACE_TEXT } from '../../systems/ziwei/texts'
import type { Hua, PalaceName } from '../../systems/ziwei/ziwei'
import { TH } from './words.th'
import { WESTERN_GD_EN, type WesternGdWords } from '../../arts/western/goodDaysWords'
import { VEDIC_GD_EN, type VedicGdWords } from '../../arts/vedic/goodDaysWords'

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

export type FsStarWhy = 'ruling' | 'white' | 'scholarGood' | 'scholar' | 'quarrel' | 'robbery' | 'sickness' | 'five'
export type FsAffliction = 'y5' | 'y2' | 'ySanSha' | 'yBreak' | 'm5' | 'm2' | 'mBreak'
export type FsMansion = 'shengQi' | 'tianYi' | 'yanNian' | 'fuWei'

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

  flyingstars: {
    star: (s: Star) => string
    s9: (name: string) => string
    white: (name: string) => string
    s4Good: (name: string) => string
    s4: (name: string) => string
    s3: (name: string) => string
    s7: (name: string) => string
    s2: (name: string) => string
    s5Block: (name: string) => string
    s5: (name: string) => string
    officer: (zh: string) => string
    breaker: (off: string) => string
    verdict: (off: string, reasons: string[]) => string
    goodOfficer: (off: string) => string
    closeOfficer: (off: string) => string
    nothing: string
    yearBreaker: (b: string, yb: string) => string
    clashBirth: (b: string) => string
    affliction: Record<FsAffliction, string>
    afflicted: (p: Palace, what: string[]) => string
    travelAvoid: (list: string[]) => string
    houseAvoid: (list: string[]) => string
    kuaClear: (kua: number, dirs: { p: Palace; m: FsMansion }[]) => string
    kuaNone: (kua: number) => string
    slotsNote: string
    hourWhy: Record<FsStarWhy, string>
    hourStar: (s: Star, why: FsStarWhy) => string
    hourBreaker: (b: string) => string
    hourClashBirth: (b: string) => string
    hourLabel: (o: { branch: Branch; star: Star; late: boolean }) => string
  }

  ziwei: {
    palace: (n: PalaceName) => string
    dayIn: (p: string) => string
    dayNear: (p: string, main: string) => string
    hua: (stem: Stem, star: string, h: Hua) => string
    jiMain: (label: string, main: string) => string
    jiIn: (label: string, p: string) => string
    jiNear: (label: string, main: string, from: string) => string
    huaIn: (label: string, p: string) => string
    luNear: (label: string, main: string) => string
    generalGood: (reasons: string[]) => string
    generalCaution: (reasons: string[]) => string
    hourJi: (star: string, palace: PalaceName) => string
    hourHua: (star: string, h: Hua) => string
    hourPalace: (palace: PalaceName) => string
    best: (range: string, gz: string, why: string[]) => string
    noTouch: string
    hourLabel: (gz: string, branch: Branch, palace: string, part: -1 | 0 | 1) => string
    slotsNote: (palaces: string[]) => string
  }

  vedic: VedicGdWords
}

// ---------- English ----------

/** English for the twelve hour gods (lunar-typescript gives simplified forms). */
export const HOUR_GOD_EN: Record<string, string> = {
  青龙: 'Green Dragon', 明堂: 'Bright Hall', 金匮: 'Golden Coffer', 天德: 'Heavenly Virtue', 玉堂: 'Jade Hall', 司命: 'Life Keeper',
  天刑: 'Heavenly Punishment', 朱雀: 'Red Bird', 白虎: 'White Tiger', 天牢: 'Heavenly Prison', 玄武: 'Black Tortoise', 勾陈: 'Hooked Array',
}
export { DAY_NAME } from './weekdays'
export const OFFICER_EN: Record<string, string> = { 建: 'Establish', 除: 'Remove', 满: 'Full', 平: 'Balance', 定: 'Stable', 执: 'Initiate', 破: 'Destruction', 危: 'Danger', 成: 'Success', 收: 'Receive', 开: 'Open', 闭: 'Close' }
export const MANSION_EN: Record<FsMansion, string> = { shengQi: '生氣 Life energy', tianYi: '天醫 Heavenly doctor', yanNian: '延年 Longevity', fuWei: '伏位 Stability' }
export const HUA_EN: Record<Hua, string> = { 祿: 'gain', 權: 'authority', 科: 'recognition', 忌: 'obstacle' }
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

  flyingstars: {
    star: (s) => `${STARS[s].ja.slice(0, 2)} ${STARS[s].en.replace(/ (Water|Earth|Wood|Metal|Fire)$/, '')}`,
    s9: (name) => `Day star ${name}: the ruling star of Period 9 (2024–2043), bright and celebratory.`,
    white: (name) => `Day star ${name}: one of the three white stars, auspicious for most matters.`,
    s4Good: (name) => `Day star ${name}: the scholar and romance star, good for this.`,
    s4: (name) => `Day star ${name}: gentle, favours study and romance.`,
    s3: (name) => `Day star ${name}: the quarrel star; disputes and gossip come easily.`,
    s7: (name) => `Day star ${name}: the robbery star; guard money and agreements.`,
    s2: (name) => `Day star ${name}: the sickness star.`,
    s5Block: (name) => `Day star ${name}: the Five Yellow in the centre; never move in or break ground today.`,
    s5: (name) => `Day star ${name}: the Five Yellow, the heaviest misfortune star.`,
    officer: (zh) => `${zh} ${OFFICER_EN[zh] ?? ''} day`,
    breaker: (off) => `${off} (月破, the month breaker): avoid important starts.`,
    verdict: (off, reasons) => `${off}: ${reasons.join('; ')}.`,
    goodOfficer: (off) => `${off}: a good officer.`,
    closeOfficer: (off) => `${off}: poor for new starts.`,
    nothing: 'The almanac says nothing is suitable today.',
    yearBreaker: (b, yb) => `歲破日 Year breaker day: the day branch ${b} clashes the year's ${yb}, the worst kind of day in the year.`,
    clashBirth: (b) => `The day clashes your birth-year branch ${b}.`,
    affliction: { y5: 'year 五黃', y2: 'year 二黑', ySanSha: 'year 三煞', yBreak: '歲破', m5: 'month 五黃', m2: 'month 二黑', mBreak: '月破' },
    afflicted: (p, what) => `${PALACE_EN[p]} (${what.join(', ')})`,
    travelAvoid: (list) => `Afflicted directions to avoid heading towards: ${list.join('; ')}.`,
    houseAvoid: (list) => `Do not break ground, renovate or move towards: ${list.join('; ')}.`,
    kuaClear: (kua, ds) => `Your good Ming Gua ${kua} directions that are clear this month: ${ds.map((d) => `${PALACE_EN[d.p]} (${MANSION_EN[d.m]})`).join(', ')}.`,
    kuaNone: (kua) => `All your good Ming Gua ${kua} directions are afflicted this month.`,
    slotsNote:
      'The day\'s twelve double hours (clock time) with their hourly flying star (時家紫白, rising after the winter solstice and falling after the summer one), rated by that star for this purpose, by the hour breaker (the hour that clashes the day branch) and by any clash with your birth year. There is no reliable hourly officer, so none is used.',
    hourWhy: {
      ruling: 'ruling star of Period 9',
      white: 'a white star',
      scholarGood: 'scholar and romance star, good for this',
      scholar: 'gentle scholar star',
      quarrel: 'quarrel star',
      robbery: 'robbery star',
      sickness: 'sickness star',
      five: 'the Five Yellow',
    },
    hourStar: (s, why) => `${STARS[s].ja.slice(0, 2)} ${EN.flyingstars.hourWhy[why]}`,
    hourBreaker: (b) => `hour breaker, clashes the day ${b}`,
    hourClashBirth: (b) => `clashes your birth year ${b}`,
    hourLabel: (o) => {
      const name = `${o.branch} ${BRANCH_INFO[o.branch].animal} hour, star ${o.star} ${STARS[o.star].ja.slice(0, 2)}`
      return o.late ? `${name} (late 子, the next day's)` : o.branch === '子' ? `${name} (early 子)` : name
    },
  },

  ziwei: {
    palace: (n) => `${n} ${PALACE_TEXT[n].en}`,
    dayIn: (p) => `The day falls in your ${p} palace (流日), the palace of this matter.`,
    dayNear: (p, main) => `The day falls in your ${p} palace, which faces or supports the ${main} palace.`,
    hua: (stem, star, h) => `the day stem ${stem} turns ${star} 化${h} (${HUA_EN[h]})`,
    jiMain: (label, main) => `${label} in your ${main} palace: an obstacle falls right on this matter.`,
    jiIn: (label, p) => `${label} in your ${p} palace.`,
    jiNear: (label, main, from) => `${label}, pressing on the ${main} palace from ${from}.`,
    huaIn: (label, p) => `${label} in your ${p} palace.`,
    luNear: (label, main) => `${label}, supporting the ${main} palace.`,
    generalGood: (reasons) => `A good day in general: ${reasons.join('; ')}.`,
    generalCaution: (reasons) => `A day to take care in general: ${reasons.join('; ')}.`,
    hourJi: (star, palace) => `${star} 化忌 on your ${palace}`,
    hourHua: (star, h) => `${star} 化${h}`,
    hourPalace: (palace) => `hour palace ${palace}`,
    best: (range, gz, why) => `${range} (${gz} hour: ${why.join(', ')})`,
    noTouch: 'no transformation touches this matter',
    hourLabel: (gz, branch, palace, part) => {
      const name = `${gz} ${BRANCH_INFO[branch].animal} hour in your ${palace}`
      return part === 1 ? `${name} (late 子, the next day's first hour)` : branch === '子' ? `${name} (early 子)` : name
    },
    slotsNote: (palaces) =>
      `The day's twelve 流時 double hours (clock time), rated by whether the hour's stem brings 化祿, 化權 or 化科 to your ${palaces.join(' and ')} palace or 化忌 onto it, and whether the hour lights that palace.`,
  },

  vedic: VEDIC_GD_EN,
}

export const GOODDAYS_WORDS: Record<Lang, GoodDaysWords> = { en: EN, th: TH }

// The word set a scorer uses is chosen in wordSet.ts (gdWords), with the plain screen sets beside these.
