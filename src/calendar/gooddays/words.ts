// The words the Good days scorers write: reasons, warnings, best times, slot labels and
// slot notes, for every art. The rules (scores, which case applies) stay in each art's file;
// only the wording lives here. EN is the English the scorers have always written, word for
// word; the Thai is in words.th.ts. Sentences are functions that take the facts.
import type { Lang } from '../../i18n/lang'
import { enActivity } from '../almanac'
import { BRANCH_INFO, type Branch, type Element, type Stem } from '../../shared/ganzhi'
import type { PillarName } from '../interactions'
import type { Role } from '../purposes'
import type { Body, Sign } from '../../astro/ephemeris'
import { DAY_PLANET_EN, DAY_PLANET_TH, S, type DayPlanet } from '../../systems/thai/thai'
import { REUK_TEXT, TAKSA_TEXT } from '../../systems/thai/texts'
import { PALACE_EN, STARS, type Palace, type Rokuyo, type Star } from '../../systems/ninestar/ninestar'
import type { Holiday, Officer } from '../../systems/saju/almanac'
import { DAY_SUITS } from '../../systems/numerology/texts'
import { PALACE_TEXT } from '../../systems/ziwei/texts'
import type { Hua, PalaceName } from '../../systems/ziwei/ziwei'
import { LUNAR_MONTHS, TARAS } from '../../systems/vedic/panchang'
import { NAKSHATRAS, YOGAS, karanaName, tithiName } from '../../systems/vedic/vedic'
import { TH } from './words.th'

type Taksa = S.TaksaPlace
type Reuk = S.ReukGroup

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

export type JapanMark = 'tensha' | 'ichiryuLoan' | 'ichiryu' | 'ichiryuFuneral' | 'fujoju' | 'fujojuPlain' | 'sanrinbo' | 'sanrinboMove' | 'tora' | 'toraWedding' | 'toraFuneral' | 'miWedding'
export type KokuPart = 'night' | 'on' | 'first' | 'second' | null
export type FsStarWhy = 'ruling' | 'white' | 'scholarGood' | 'scholar' | 'quarrel' | 'robbery' | 'sickness' | 'five'
export type FsAffliction = 'y5' | 'y2' | 'ySanSha' | 'yBreak' | 'm5' | 'm2' | 'mBreak'
export type FsMansion = 'shengQi' | 'tianYi' | 'yanNian' | 'fuWei'
export type NakClass = 'fixed' | 'movable' | 'fierce' | 'mixed' | 'swift' | 'soft' | 'sharp'
export type VedicBar = 'rahu' | 'yama' | 'gulika' | 'vishti'
export type ChogNote = 'amrit' | 'shubh' | 'labh' | 'chalGood' | 'chal' | 'udvegGov' | 'udveg' | 'kaal' | 'rog'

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

  thai: {
    thongchai: string
    athibodi: string
    ubatBlock: string
    ubat: string
    lokaBlock: string
    loka: string
    goodDithi: (names: string[]) => string
    banBlock: (names: string[]) => string
    ban: (names: string[]) => string
    badDithi: (names: string[]) => string
    akkhaniroth: (th: string, en: string) => string
    kalakiniBlock: (wd: number) => string
    kalakini: (wd: number) => string
    placeServes: (wd: number, place: Taksa) => string
    placeGood: (wd: number, place: Taksa) => string
    holyPrayer: string
    holyAvoid: string
    noWedWednesday: string
    samrot7: (friday: boolean) => string
    riangmon: string
    noMoveSaturday: string
    noHaircutWednesday: string
    noCremationFriday: string
    phaophi15: string
    reukSuits: (r: Reuk) => string
    reukHarsh: (r: Reuk) => string
    reukPlain: (r: Reuk) => string
    best: (o: { from: string; to: string; night: boolean; index: number; planet: DayPlanet; why: string[] }) => string
    yourPlanet: (place: Taksa) => string
    kalakiniPlanet: string
    reukName: (r: Reuk) => string
    harsh: (r: Reuk) => string
    watchLabel: (o: { night: boolean; index: number; planet: DayPlanet; prevWeekday: number | null }) => string
    slotsNote: string
  }

  western: {
    moonSuits: (s: Sign) => string
    moonMod: (s: Sign, mod: 'cardinal' | 'fixed' | 'mutable') => string
    exaltTaurus: string
    homeCancer: string
    fallScorpio: string
    detrCapricorn: string
    newMoon: string
    waxing: (pct: number) => string
    waning: string
    waningTreat: string
    fullSurgery: string
    span: (from: string, to: string | null) => string
    vocAll: (span: string) => string
    vocPart: (span: string) => string
    mercury2: string
    mercury1: string
    mercuryStation: string
    venus2: string
    venus1: string
    mars: string
    eclipse: (o: { solar: boolean; kind: string; time: string; at: number; tz: string }) => string
    eclipseDay: (name: string) => string
    eclipseNear: (name: string) => string
    aspect: (tone: 'help' | 'pressure' | 'friction', body: Body, angle: number, target: 'Sun' | 'Moon' | 'Ascendant') => string
    best: (from: string, to: string, ruler: Body) => string
    slotsNote: string
    hourLabel: (o: { ruler: Body; kind: 'prevNight' | 'day' | 'night'; n: number; weekday: number; before: boolean; past: boolean }) => string
    hourSuits: (ruler: Body) => string
    hourMalefic: (ruler: Body) => string
    hourPlain: (ruler: Body) => string
    voc: string
    plusVoc: (note: string) => string
  }

  japanese: {
    taian: (r: Rokuyo) => string
    tomobikiFuneral: (r: Rokuyo) => string
    tomobikiCelebration: (r: Rokuyo) => string
    tomobiki: (r: Rokuyo) => string
    sensho: (r: Rokuyo) => string
    senbu: (r: Rokuyo) => string
    shakko: (r: Rokuyo) => string
    butsumetsuCelebration: (r: Rokuyo) => string
    butsumetsuRites: (r: Rokuyo) => string
    butsumetsu: (r: Rokuyo) => string
    mark: Record<JapanMark, string>
    mi: (strong: boolean) => string
    starSupports: (star: string, mine: string) => string
    starSame: (star: string) => string
    starControls: (star: string, mine: string) => string
    noDirection: string
    moveDirections: (ps: Palace[]) => string
    yearMonthDirections: (ps: Palace[]) => string
    travelDirections: (ps: Palace[]) => string
    /** The 六曜's good hours in words; undefined for 仏滅, which has none. */
    rokuyoTime: Record<Rokuyo, string | undefined>
    best: (r: Rokuyo, heads: Palace[] | null) => string
    /** One note per stretch, in the order of ROKUYO_HOURS in japanese.ts. */
    rokuyoHours: Record<Rokuyo, string[]>
    tomobikiFuneralHour: string
    butsumetsuRitesHour: string
    kokuLabel: (k: number, part: KokuPart) => string
    slotsNote: (r: Rokuyo) => string
  }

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

  numerology: {
    name: (who: 'Personal' | 'Universal', label: string) => string
    master: (name: string, master: number) => string
    best: (name: string, n: number) => string
    good: (name: string, n: number) => string
    poor: (name: string, n: number) => string
    mine: (lifePath: number) => string
    test: (challenge: number) => string
    year9: string
    year1: string
    month: (label: string) => string
    slotsNote: string
  }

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

  vedic: {
    tithi: (shukla: boolean, tithi: number) => string
    amavasyaRite: string
    amavasya: string
    rikta: (tn: string) => string
    goodTithi: (tn: string) => string
    lateWaning: (tn: string) => string
    ekadashi: string
    purnima: string
    sankranti: string
    nakClass: Record<NakClass, string>
    nak: (n: number, cls: NakClass) => string
    nakSuits: (nn: string) => string
    nakAvoid: (nn: string) => string
    nakPlain: (nn: string) => string
    nakMoves: (n: number, time: string) => string
    beneficDay: (wd: number) => string
    harshDay: (wd: number) => string
    loanTuesday: string
    repayTuesday: string
    noHaircut: (wd: number) => string
    mahapata: (yoga: number) => string
    badYoga: (yoga: number) => string
    goodYoga: (yoga: number) => string
    vishti: (from: string, to: string | null) => string
    taraGood: (tara: number, birthNak: number) => string
    taraBad: (tara: number) => string
    taraNeutral: (tara: number) => string
    chandrashtamaBlock: string
    chandrashtama: string
    cbGood: (house: number) => string
    cbBad: (house: number, label: string) => string
    kharmas: (dhanu: boolean) => string
    chaturmas: (month: number) => string
    adhika: (month: number) => string
    shukraAsta: string
    guruAsta: string
    panchakaFuneral: string
    panchakaBed: (bed: boolean) => string
    panchakaSouth: string
    best: (o: { from: string; to: string; abhijit: 'is' | 'takes' | null; rahuFrom: string; rahuTo: string; bhadra: boolean }) => string
    panchang: (o: { sunrise: string; tithi: string; nak: number; yoga: number; karana: number }) => string
    slotsNote: string
    chog: (name: string, gloss: string) => string
    chogNote: Record<ChogNote, string>
    whose: (vara: number | null, night: boolean) => string
    bar: Record<VedicBar, { name: string; note: string }>
    barJoin: (names: string[]) => string
    abhijit: string
    abhijitNote: string
  }
}

// ---------- English ----------

/** English for the twelve hour gods (lunar-typescript gives simplified forms). */
export const HOUR_GOD_EN: Record<string, string> = {
  青龙: 'Green Dragon', 明堂: 'Bright Hall', 金匮: 'Golden Coffer', 天德: 'Heavenly Virtue', 玉堂: 'Jade Hall', 司命: 'Life Keeper',
  天刑: 'Heavenly Punishment', 朱雀: 'Red Bird', 白虎: 'White Tiger', 天牢: 'Heavenly Prison', 玄武: 'Black Tortoise', 勾陈: 'Hooked Array',
}
const DAY_NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const ROKUYO_EN: Record<Rokuyo, string> = { 大安: 'Great peace', 赤口: 'Red mouth', 先勝: 'Win first', 友引: 'Pull a friend', 先負: 'Lose first', 仏滅: 'Buddha’s death' }
const rk = (r: Rokuyo) => `${r} ${ROKUYO_EN[r]}`
/** The twelve 刻 (two-hour periods on the modern clock, 子 from 23:00). */
const KOKU = ['子 Rat', '丑 Ox', '寅 Tiger', '卯 Rabbit', '辰 Dragon', '巳 Snake', '午 Horse', '未 Goat', '申 Monkey', '酉 Rooster', '戌 Dog', '亥 Pig']
const OFFICER_EN: Record<string, string> = { 建: 'Establish', 除: 'Remove', 满: 'Full', 平: 'Balance', 定: 'Stable', 执: 'Initiate', 破: 'Destruction', 危: 'Danger', 成: 'Success', 收: 'Receive', 开: 'Open', 闭: 'Close' }
const MANSION_EN: Record<FsMansion, string> = { shengQi: '生氣 Life energy', tianYi: '天醫 Heavenly doctor', yanNian: '延年 Longevity', fuWei: '伏位 Stability' }
const ASPECT_NAME: Record<number, string> = { 0: 'conjunct', 60: 'sextile', 90: 'square', 120: 'trine', 180: 'opposite' }
/** What each planet's hour brings, in a few words (Lilly, Christian Astrology, on the hours). */
const HOUR_GLOSS: Record<string, string> = {
  Sun: 'honours, standing, dealing with superiors',
  Moon: 'journeys, the public, home matters',
  Mercury: 'writing, signing, trade, messages',
  Venus: 'love, marriage, beauty, pleasure',
  Mars: 'quarrels, cutting, haste',
  Jupiter: 'gain, law, good fortune',
  Saturn: 'delays, burdens, endings',
}
const HUA_EN: Record<Hua, string> = { 祿: 'gain', 權: 'authority', 科: 'recognition', 忌: 'obstacle' }
const SI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']
const ANIMAL = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig']
const dirs = (ps: Palace[]) => ps.map((p) => PALACE_EN[p]).join(', ')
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

  thai: {
    thongchai: `วันธงชัย Victory day: this Thai year's best weekday for starting things.`,
    athibodi: `วันอธิบดี Lordship day: good for taking office and dealing with people above you.`,
    ubatBlock: `วันอุบาทว์ Misfortune day of this Thai year: the textbook says avoid auspicious undertakings.`,
    ubat: `วันอุบาทว์ Misfortune day of this Thai year.`,
    lokaBlock: `วันโลกาวินาศ Ruin day: this Thai year's worst weekday for new beginnings.`,
    loka: `วันโลกาวินาศ Ruin day of this Thai year.`,
    goodDithi: (names) => `Lucky lunar day: ${names.join(', ')}.`,
    banBlock: (names) => `The textbook bans auspicious ceremonies today: ${names.join(', ')}.`,
    ban: (names) => `Textbook ban day: ${names.join(', ')}.`,
    badDithi: (names) => `Unlucky lunar-day names: ${names.join(', ')}.`,
    akkhaniroth: (th, en) => `ดิถีอัคนิโรธ: today the textbook says avoid ${th} (${en}).`,
    kalakiniBlock: (wd) => `${DAY_NAME[wd]} is your วันกาลกิณี (Misfortune weekday in ทักษา): avoid it for anything important.`,
    kalakini: (wd) => `${DAY_NAME[wd]} is your วันกาลกิณี (Misfortune weekday).`,
    placeServes: (wd, place) => `${DAY_NAME[wd]} is your ${place} day (${TAKSA_TEXT[place].en}: ${TAKSA_TEXT[place].text}), which serves this purpose.`,
    placeGood: (wd, place) => `${DAY_NAME[wd]} is your ${place} day (${TAKSA_TEXT[place].en}).`,
    holyPrayer: 'วันพระ, a Buddhist holy day: the best day for merit, prayer and temple visits.',
    holyAvoid: 'วันพระ: custom avoids this on a holy day, when monks keep their own observances.',
    noWedWednesday: 'Custom says do not marry on a Wednesday (ห้ามแต่งงานวันพุธ): Mercury is unsteady and a marriage should last.',
    samrot7: (friday) => `สมรส 7: weddings are avoided on the 7th of the waxing or waning moon${friday ? ', above all on a Friday' : ''}.`,
    riangmon: 'ดิถีเรียงหมอน: a traditional wedding day.',
    noMoveSaturday: 'Custom says do not move into a new house on a Saturday (ห้ามขึ้นบ้านใหม่วันเสาร์).',
    noHaircutWednesday: 'Custom says no haircut on a Wednesday (ห้ามตัดผมวันพุธ).',
    noCremationFriday: 'Custom says no cremation on a Friday (ห้ามเผาศพวันศุกร์).',
    phaophi15: 'เผาผี 15: cremation is avoided on the 15th of the moon.',
    reukSuits: (r) => `In the morning the Moon gives ${S.REUK_TH[r]} (${REUK_TEXT[r]}), which suits this purpose.`,
    reukHarsh: (r) => `In the morning the Moon gives ${S.REUK_TH[r]} (${REUK_TEXT[r]}), one of the three harsh ฤกษ์.`,
    reukPlain: (r) => `In the morning the Moon gives ${S.REUK_TH[r]} (${REUK_TEXT[r]}).`,
    best: (o) => `${o.from}–${o.to} (${o.night ? 'night' : 'day'} watch ${o.index}, ruled by ${DAY_PLANET_TH[o.planet]} ${DAY_PLANET_EN[o.planet]}${o.why.length ? `: ${o.why.join(', ')}` : ''})`,
    yourPlanet: (place) => `your ${place} planet`,
    kalakiniPlanet: 'your กาลกิณี planet',
    reukName: (r) => S.REUK_TH[r],
    harsh: (r) => `harsh ${S.REUK_TH[r]}`,
    watchLabel: (o) =>
      `${o.night ? 'ยามกลางคืน' : 'ยามกลางวัน'} ${o.night ? 'Night' : 'Day'} watch ${o.index} (${DAY_PLANET_TH[o.planet]} ${DAY_PLANET_EN[o.planet]})${o.prevWeekday !== null ? `, ${DAY_NAME[o.prevWeekday]}'s night` : ''}`,
    slotsNote:
      'The ยามอัฐกาล watches, eight by day from 06:00 and eight by night from 18:00, each 1.5 hours and ruled by a planet, rated by your ทักษา and the Moon\'s ฤกษ์; before 06:00 the watches are the previous Thai day\'s night.',
  },

  western: {
    moonSuits: (s) => `The Moon is in ${s} at midday, a sign that suits this purpose.`,
    moonMod: (s, mod) => `The Moon is in ${s}, a ${mod} sign (${mod === 'fixed' ? 'for what should last' : mod === 'cardinal' ? 'for a quick start' : 'for what may change'}).`,
    exaltTaurus: 'The Moon is exalted in Taurus: steady and fruitful.',
    homeCancer: 'The Moon is at home in Cancer.',
    fallScorpio: 'The Moon is in its fall in Scorpio: feelings run deep and things can turn sour.',
    detrCapricorn: 'The Moon is in its detriment in Capricorn: cool and hard going.',
    newMoon: 'New Moon day (the dark Moon): wait until the crescent shows before starting.',
    waxing: (pct) => `The Moon is waxing (${pct}% of the way to full): good for things that should grow.`,
    waning: 'The Moon is waning: better for finishing than for starting.',
    waningTreat: 'The Moon is waning, the traditional time for treatment and removing things.',
    fullSurgery: 'Close to the Full Moon: traditional advice avoids surgery now (more swelling and bleeding).',
    span: (from, to) => `${from}–${to ?? 'after midnight'}`,
    vocAll: (span) => `The Moon is void of course all through the hours you can use (${span}): the classic advice is that what starts now comes to nothing.`,
    vocPart: (span) => `The Moon is void of course ${span}: do not start then.`,
    mercury2: 'Mercury is retrograde: electional astrologers avoid signing, launching, buying and travel plans now (delays, rework, misunderstandings).',
    mercury1: 'Mercury is retrograde: expect delays and double-check details.',
    mercuryStation: 'Mercury is standing still (turning) within a day: a jolt in plans and messages.',
    venus2: 'Venus is retrograde: the classic time not to marry or commit; old loves and doubts return.',
    venus1: 'Venus is retrograde: not a time for beauty changes or big purchases.',
    mars: 'Mars is retrograde: effort stalls or backfires; avoid surgery, fights and heavy building starts.',
    eclipse: (o) =>
      `${o.solar ? 'solar' : 'lunar'} eclipse (${o.kind}) at ${o.time} on ${new Intl.DateTimeFormat('en-GB', { timeZone: o.tz, day: 'numeric', month: 'short' }).format(new Date(o.at))}`,
    eclipseDay: (name) => `Eclipse day: a ${name}. Eclipses are avoided for any new start.`,
    eclipseNear: (name) => `Within three days of a ${name}: avoid new starts.`,
    aspect: (tone, body, angle, target) => {
      const text = `Transiting ${body} ${ASPECT_NAME[angle]} your natal ${target}`
      return tone === 'help' ? `${text}: a helpful link to you.` : tone === 'pressure' ? `${text}: pressure on you today.` : `${text}: a touch of friction.`
    },
    best: (from, to, ruler) => `${from}–${to} (hour of ${ruler})`,
    slotsNote: 'The planetary hours: daylight and darkness each cut into twelve equal hours from sunrise and sunset, each ruled by a planet, rated by that planet for the purpose and by the Moon void of course.',
    hourLabel: (o) => {
      const name = o.kind === 'prevNight' ? `night hour ${o.n} of ${DAY_NAME[o.weekday]}` : o.kind === 'day' ? `day hour ${o.n}` : `night hour ${o.n}`
      return `Hour of ${o.ruler} (${name}${o.before ? ', from before midnight' : ''}${o.past ? ', on past midnight' : ''})`
    },
    hourSuits: (ruler) => `${ruler} suits this: ${HOUR_GLOSS[ruler]}`,
    hourMalefic: (ruler) => `${ruler} is a malefic: ${HOUR_GLOSS[ruler]}`,
    hourPlain: (ruler) => `${ruler}: ${HOUR_GLOSS[ruler]}`,
    voc: 'Moon void of course: what starts now comes to nothing',
    plusVoc: (note) => `${note}; Moon void of course`,
  },

  japanese: {
    taian: (r) => `${rk(r)}: the best of the six days, good for everything.`,
    tomobikiFuneral: (r) => `${rk(r)}: never a funeral, which would “pull a friend” after the dead.`,
    tomobikiCelebration: (r) => `${rk(r)}: good for weddings and celebrations, which “bring friends” to share the joy.`,
    tomobiki: (r) => `${rk(r)}: good in the morning and evening.`,
    sensho: (r) => `${rk(r)}: good in the morning, poor in the afternoon.`,
    senbu: (r) => `${rk(r)}: keep things quiet in the morning; the afternoon is better.`,
    shakko: (r) => `${rk(r)}: unlucky except at noon (11:00–13:00).`,
    butsumetsuCelebration: (r) => `${rk(r)}: the unluckiest of the six days; weddings and engagements are not held.`,
    butsumetsuRites: (r) => `${rk(r)}: no bar to rites for the dead.`,
    butsumetsu: (r) => `${rk(r)}: the unluckiest of the six days; most people avoid starts and moves.`,
    mark: {
      tensha: '天赦日 Heaven’s pardon day: the luckiest day in the Japanese calendar, when heaven forgives everything; good for any start.',
      ichiryuLoan: '一粒万倍日 One grain, ten-thousandfold: a debt taken on today multiplies too, so borrowing is avoided.',
      ichiryu: '一粒万倍日 One grain, ten-thousandfold: what starts today multiplies (also true of debts, so do not borrow).',
      ichiryuFuneral: '一粒万倍日: grief may “multiply”; some avoid funerals today.',
      fujoju: '不成就日 Day of no success: whatever starts today does not come to fruit.',
      fujojuPlain: '不成就日 Day of no success.',
      sanrinbo: '三隣亡 Three-neighbour ruin: the day building work is never started (fire spreads to three houses).',
      sanrinboMove: '三隣亡: a day builders avoid; some extend it to moving in and buying a house.',
      tora: '寅の日 Tiger day: the tiger goes a thousand ri and comes home, good for travel and money.',
      toraWedding: '寅の日 Tiger day: avoided for weddings (the bride may “come home”).',
      toraFuneral: '寅の日 Tiger day: avoided for funerals (death may “return”).',
      miWedding: '巳の日: some avoid weddings, as Benzaiten is jealous.',
    },
    mi: (strong) => `${strong ? '己巳の日' : '巳の日'} Snake day of Benzaiten: good for money and the arts${strong ? ', the strongest of them (every 60 days)' : ''}.`,
    starSupports: (star, mine) => `The day star ${star} supports your main star ${mine}.`,
    starSame: (star) => `The day star ${star} is the same element as your main star.`,
    starControls: (star, mine) => `The day star ${star} controls your main star ${mine}: a day of pressure for you.`,
    noDirection: 'No direction is lucky for you in both this year and this month: a move now goes against Nine Star Ki.',
    moveDirections: (ps) => `Lucky directions to move towards (year, month and day all agree): ${dirs(ps)}.`,
    yearMonthDirections: (ps) => `Lucky directions this year and month: ${dirs(ps)} (not lucky on this day itself).`,
    travelDirections: (ps) => `Lucky directions to travel towards today: ${dirs(ps)}.`,
    rokuyoTime: {
      大安: 'any time of day (大安 is good all day)',
      先勝: 'the morning, before noon (先勝: “the early one wins”)',
      友引: 'morning or evening; avoid 11:00–13:00 (友引)',
      先負: 'the afternoon, from 14:00 (先負: “haste loses”)',
      赤口: 'only 11:00–13:00 (赤口 is good at noon alone)',
      仏滅: undefined,
    },
    best: (r, heads) => `${EN.japanese.rokuyoTime[r]}${heads ? `; head ${dirs(heads)}` : ''}`,
    rokuyoHours: {
      大安: ['大安: good all day'],
      先勝: ['先勝: before noon is lucky', '先勝: afternoon, before the bad stretch', '先勝: the unlucky afternoon', '先勝: evening, after the bad stretch'],
      友引: ['友引: night and morning are lucky', '友引: noon is unlucky', '友引: between noon and evening', '友引: evening and night are lucky'],
      先負: ['先負: before noon is unlucky', '先負: early afternoon, turning lucky', '先負: afternoon and evening are lucky'],
      仏滅: ['仏滅: unlucky all day'],
      赤口: ['赤口: unlucky outside noon', '赤口: noon alone is lucky', '赤口: unlucky outside noon'],
    },
    tomobikiFuneralHour: '友引: never a funeral, at any hour',
    butsumetsuRitesHour: '仏滅: no bar to rites for the dead',
    kokuLabel: (k, part) => {
      const [zh, animal] = KOKU[k].split(' ')
      const name = `${zh}の刻 (${animal} hour)`
      return part === 'night' ? `${name}, from 23:00 the night before` : part === 'on' ? `${name}, on to 01:00` : part ? `${name}, ${part} part` : name
    },
    slotsNote: (r) => `The day's twelve 刻 (two-hour periods on the modern clock), rated by the traditional good and bad times of ${r} ${ROKUYO_EN[r]}.`,
  },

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

  numerology: {
    name: (who, label) => `${who} Day ${label}`,
    master: (name, master) => `${name}: a master day that suits this purpose${master === 11 ? ' (inspiration and insight)' : ' (building something that lasts)'}.`,
    best: (name, n) => `${name}: ${DAY_SUITS[n].suits}. The best number for this.`,
    good: (name, n) => `${name}: ${DAY_SUITS[n].suits}.`,
    poor: (name, n) => `${name}: a poor fit; this number is better for ${DAY_SUITS[n].suits}, and warns against ${DAY_SUITS[n].avoid}.`,
    mine: (lp) => `The Personal Day equals your Life Path ${lp}: a day that feels like your own.`,
    test: (ch) => `The Personal Day equals your current Challenge number ${ch}: that lesson tends to show up today.`,
    year9: 'You are in a Personal Year 9, a year for finishing rather than founding; keep new ventures small until January.',
    year1: 'You are in a Personal Year 1, the start of a new nine-year cycle: good for beginnings.',
    month: (label) => `Your Personal Month ${label} also suits this.`,
    slotsNote: 'Numerology rates whole days, not hours: the Personal and Universal Day numbers hold from midnight to midnight.',
  },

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

  vedic: {
    tithi: (shukla, tithi) => `${shukla ? 'Shukla' : 'Krishna'} ${tithiName(tithi)}`,
    amavasyaRite: 'Amavasya (new moon): the day for rites to the ancestors.',
    amavasya: 'Amavasya (new moon): no new starts.',
    rikta: (tn) => `${tn} is a Rikta (empty) tithi: avoided for auspicious starts.`,
    goodTithi: (tn) => `${tn}: a favourable tithi.`,
    lateWaning: (tn) => `${tn}: late in the waning fortnight, weaker for weddings and house-warming.`,
    ekadashi: 'Ekadashi: a day of fasting and devotion.',
    purnima: 'Purnima (full moon): a holy day for worship.',
    sankranti: 'Sankranti (the Sun changes sign today): avoided for muhurta.',
    nakClass: { fixed: 'fixed (Dhruva)', movable: 'movable (Chara)', fierce: 'fierce (Ugra)', mixed: 'mixed (Mishra)', swift: 'swift (Kshipra)', soft: 'soft (Mridu)', sharp: 'sharp (Tikshna)' },
    nak: (n, cls) => `${NAKSHATRAS[n]}, a ${EN.vedic.nakClass[cls]} nakshatra`,
    nakSuits: (nn) => `The Moon is in ${nn}, classically suited to this.`,
    nakAvoid: (nn) => `The Moon is in ${nn}, avoided for gentle and auspicious work.`,
    nakPlain: (nn) => `The Moon is in ${nn}.`,
    nakMoves: (n, time) => `It moves into ${NAKSHATRAS[n]} at ${time}.`,
    beneficDay: (wd) => `${['', 'Monday (Moon)', '', 'Wednesday (Mercury)', 'Thursday (Jupiter)', 'Friday (Venus)'][wd]}: a benefic weekday.`,
    harshDay: (wd) => `${wd === 2 ? 'Tuesday (Mars)' : 'Saturday (Saturn)'}: a harsh weekday for auspicious starts.`,
    loanTuesday: 'Tuesday (Mangalvar): custom holds that a loan taken on a Tuesday is hard to clear.',
    repayTuesday: 'Tuesday (Mangalvar): custom holds that a debt repaid on a Tuesday does not come back.',
    noHaircut: (wd) => `No haircut on a ${wd === 2 ? 'Tuesday' : 'Saturday'} by the Kshaura rules.`,
    mahapata: (y) => `${YOGAS[y]} yoga: one of the two great evil yogas (Mahapata), never used for muhurta.`,
    badYoga: (y) => `${YOGAS[y]} yoga at sunrise: counted inauspicious.`,
    goodYoga: (y) => `${YOGAS[y]} yoga: an auspicious yoga.`,
    vishti: (from, to) => `Vishti (Bhadra) karana ${from}–${to ?? 'after midnight'}: no auspicious work in that time.`,
    taraGood: (tara, birthNak) => `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en}) from your birth star ${NAKSHATRAS[birthNak]}, ${TARAS[tara].text}.`,
    taraBad: (tara) => `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en}) from your birth star, ${TARAS[tara].text}.`,
    taraNeutral: (tara) => `Tara Bala: ${TARAS[tara].name} (${TARAS[tara].en}), ${TARAS[tara].text}.`,
    chandrashtamaBlock: `Chandrashtama: the Moon is in the 8th sign from your Moon, the most sensitive days of the month.`,
    chandrashtama: 'Chandrashtama: the Moon is in the 8th sign from your Moon.',
    cbGood: (house) => `Chandra Bala: the Moon is ${house}${['', 'st', 'nd', 'rd'][house] ?? 'th'} from your Moon, a strong Moon for you.`,
    cbBad: (house, label) => `Chandra Bala: ${label} (${house}th from your Moon).`,
    kharmas: (dhanu) => `Kharmas: the Sun is in ${dhanu ? 'Dhanu (Sagittarius)' : 'Meena (Pisces)'}, a month when weddings and house-warming are not held.`,
    chaturmas: (m) => `Chaturmas (${LUNAR_MONTHS[m]}): the gods' sleep from Devshayani to Prabodhini Ekadashi; weddings and house-warming wait.`,
    adhika: (m) => `Adhika (extra) ${LUNAR_MONTHS[m]}: the leap month is avoided for ceremonies.`,
    shukraAsta: 'Shukra asta: Venus is combust (too close to the Sun); weddings and house-warming are not held.',
    guruAsta: 'Guru asta: Jupiter is combust (too close to the Sun); weddings and house-warming are not held.',
    panchakaFuneral: 'Panchaka: the Moon is in Aquarius or Pisces; a cremation now needs the five-effigy remedy.',
    panchakaBed: (bed) => `Panchaka: no ${bed ? 'making or setting a bed' : 'roofing'} while the Moon is in Aquarius or Pisces.`,
    panchakaSouth: 'Panchaka: do not set out towards the south.',
    best: (o) => `${o.from}–${o.to}${o.abhijit === 'is' ? ' (Abhijit muhurta)' : o.abhijit === 'takes' ? ', taking in Abhijit muhurta' : ''}, clear of Rahu Kalam ${o.rahuFrom}–${o.rahuTo}${o.bhadra ? ' and Bhadra' : ''}`,
    panchang: (o) => `Panchang at sunrise (${o.sunrise}): ${o.tithi}, ${NAKSHATRAS[o.nak]}, ${YOGAS[o.yoga]} yoga, ${karanaName(o.karana)} karana.`,
    slotsNote:
      'The day and night choghadiya (eight each, from sunrise and from sunset, as most North Indian panchangs give them), with Rahu Kalam, Yamaganda, Gulika and Vishti (Bhadra) marked poor and Abhijit muhurta good; before sunrise it is still the previous Hindu day\'s night.',
    chog: (name, gloss) => `${name} choghadiya (${gloss})`,
    chogNote: {
      amrit: 'the best choghadiya, good for all work',
      shubh: 'auspicious, good for ceremonies and starts',
      labh: 'gain, good for business and study',
      chalGood: 'moving, the choghadiya for travel',
      chal: 'moving: neutral, best for travel',
      udvegGov: 'anxiety, but held good for dealings with government',
      udveg: 'anxiety: avoided for new work',
      kaal: 'loss: avoided for new work',
      rog: 'illness: avoided for new work',
    },
    whose: (vara, night) => (vara !== null ? `, ${DAY_NAME[vara]}'s night` : night ? ', night' : ''),
    bar: {
      rahu: { name: 'Rahu Kalam', note: "Rahu's period: no new starts" },
      yama: { name: 'Yamaganda', note: "Yama's period: no new starts" },
      gulika: { name: 'Gulika Kalam', note: "Gulika's period (Saturn's son): avoided for new starts" },
      vishti: { name: 'Vishti (Bhadra)', note: 'Vishti karana: no auspicious work' },
    },
    barJoin: (names) => names.join(' + '),
    abhijit: 'Abhijit muhurta',
    abhijitNote: 'the victorious midday muhurta, good for any start',
  },
}

export const GOODDAYS_WORDS: Record<Lang, GoodDaysWords> = { en: EN, th: TH }

/** The word set for a scorer: English unless Thai is asked for (never the app's current language by default). */
export const gdWords = (lang: Lang = 'en'): GoodDaysWords => (lang === 'th' ? TH : EN)
