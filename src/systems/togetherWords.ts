// Words for "Read together": the fact labels, values and the notes on where the
// arts in a group meet. The rules (which note applies, agree or differ) stay in
// together.ts; these only turn the facts into sentences. English is EN here,
// Thai is TH in togetherWords.th.ts, and TOGETHER_WORDS holds both.
import type { Point, Sign } from '../astro/ephemeris'
import type { Lang } from '../i18n/lang'
import type { StrengthLabel } from '../shared/analysis'
import type { Verdict } from '../shared/flow'
import type { Element, Stem } from '../shared/ganzhi'
import type { MansionStar, Palace, Star } from './flyingstars/flyingstars'
import { KUA_TEXT, MANSION_TEXT, PALACE_EN } from './flyingstars/texts'
import { PALACE_JA } from './ninestar/ninestar'
import { starName } from './ninestar/reading'
import { CHEIRO_SINGLE } from './numerology/texts'
import { elKo } from './saju/korean'
import { VERDICT_KO } from './saju/texts'
import type { DayPlanet, YMD } from './thai/thai'
import { DAY_PLANET_EN, SIGN_EN as THAI_SIGN_EN } from './thai/thai'
import { fmtDate as thaiDate } from './thai/reading'
import { WEEKDAY_TEXT } from './thai/texts'
import { NAKSHATRAS, RASHI, SIGN_EN as VEDIC_SIGN_EN, type Graha } from './vedic/vedic'
import type { Dignity, ElementW } from './western/western'
import { MAIN_STAR_TEXT, PALACE_TEXT } from './ziwei/texts'
import type { MainStar, PalaceName } from './ziwei/ziwei'
import { TH } from './togetherWords.th'

/** A direction with the element that lives there. */
export interface DirEl {
  p: Palace
  e: Element
}
/** A palace's main stars, or the opposite palace's when it has none. */
export interface ZwMains {
  stars: MainStar[]
  borrowed: boolean
}
export type WesternLink = { kind: 'sun'; sign: Sign } | { kind: 'ruler' } | { kind: 'strong'; sign: Sign; own: boolean }

export interface TogetherWords {
  list: (xs: string[]) => string
  couldNot: (msg: string) => string
  bazi: {
    dm: string
    dmValue: (stem: Stem, polarity: 'Yang' | 'Yin', el: Element) => string
    strength: string
    strengthValue: (label: StrengthLabel, percent: number) => string
    useful: string
    unhelpful: string
    elements: (els: Element[]) => string
    luck: string
    luckValue: (o: { gz: string; start: number; end: number; verdict: Verdict }) => string
  }
  ziwei: {
    noTime: string
    stars: (m: ZwMains) => string
    life: string
    lifeValue: (gz: string, m: ZwMains) => string
    body: string
    palace: (p: PalaceName) => string
    bureau: string
    bureauValue: (b: { n: 2 | 3 | 4 | 5 | 6; name: string; en: string }) => string
    decade: string
    decadeValue: (o: { palace: PalaceName; start?: number; end?: number; m: ZwMains }) => string
    year: string
    yearValue: (gz: string, palace: PalaceName) => string
  }
  flyingstars: {
    gua: string
    guaValue: (kua: Star, group: 'East' | 'West') => string
    good: string
    avoid: string
    mansions: (xs: { dir: Palace; m: MansionStar }[]) => string
    home: string
    noHome: string
  }
  ninestar: {
    main: string
    month: string
    star: (s: Star) => string
    tilt: string
    tiltValue: (p: Palace | null) => string
    dirs: (year: number) => string
    dirsValue: (ps: Palace[]) => string
  }
  saju: {
    day: string
    strength: string
    useful: string
    usefulValue: (o: { yongsin: Element; method: '억부' | '조후'; huisin: Element; gisin: Element }) => string
    luck: string
    luckValue: (o: { gz: string; start: number; end: number; verdict: Verdict }) => string
    samjae: string
    samjaeValue: (from: number, to: number) => string
  }
  thai: {
    born: string
    bornValue: (p: DayPlanet) => string
    rising: string
    moon: string
    sign: (s: number) => string
    maha: string
    mahaValue: (p: DayPlanet, start: YMD, end: YMD) => string
    animal: string
    animalValue: (en: string, th: string) => string
  }
  vedic: {
    lagna: (known: boolean) => string
    sign: (s: number) => string
    nak: string
    nakValue: (nak: number, sign: number) => string
    dasha: string
    dashaValue: (maha: Graha, antar: Graha, end: number) => string
    sadeSati: string
    sadeSatiNow: (end: number) => string
    sadeSatiNext: (start: number, end: number) => string
  }
  western: {
    sun: string
    moon: string
    rising: string
    ruler: string
    strongest: string
    sign: (s: Sign) => string
    point: (p: Point) => string
    element: (e: ElementW) => string
  }
  numerology: {
    lifePath: string
    expression: string
    birthday: string
    year: (y: number) => string
    cheiro: string
    cheiroValue: (n: number) => string
  }
  notes: {
    dirAgreeTitle: string
    dirAgree: (o: { fav: Element[]; meet: DirEl[]; kua: Star }) => string
    dirPartlyTitle: string
    dirPartly: (o: { meet: DirEl[]; clash: DirEl[]; kua: Star }) => string
    dirDifferTitle: string
    dirDiffer: (o: { fav: Element[]; clash: DirEl[]; kua: Star; good: Palace[] }) => string
    trigramTitle: string
    trigram: (o: { kua: Star; el: Element; state: 'useful' | 'unhelpful' | 'neutral' }) => string
    lifeStarsTitle: string
    lifeStars: (o: { borrowed: boolean; all: MainStar[]; good: MainStar[]; bad: MainStar[] }) => string
    stageTitle: string
    stage: (o: { gz: string; start: number; end: number; verdict: Verdict; palace: PalaceName; m: ZwMains; ji: PalaceName | null }) => string
    elementTitle: string
    element: (o: { ja: string; nsEl: Element; stem: Stem; dm: Element }) => string
    nsDirsTitle: (year: number) => string
    nsDirs: (o: { both: Palace[]; kua: Star }) => string
    sajuTitle: string
    saju: (o: { yongsin: Element; method: '억부' | '조후'; fav: Element[]; agree: boolean }) => string
    sajuLuckTitle: string
    sajuLuck: (o: { gzKo: string; verdictKo: Verdict; gz: string; verdict: Verdict }) => string
    risingTitle: string
    rising: (o: { thai: number; vedic: number; from: 'thai' | 'vedic' }) => string
    moonTitle: string
    moon: (o: { thai: number; vedic: number }) => string
    westernTitle: (o: { what: 'lifePath' | 'cheiro'; single: number; planet: Point }) => string
    western: (o: { single: number; planet: Point; sign: Sign; house: number | null; dignity: Dignity | null; links: WesternLink[] }) => string
  }
}

const list = (xs: string[]): string => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const fmtDate = (ms: number) => new Date(ms).toISOString().slice(0, 10)
const dirName = (p: Palace) => PALACE_EN[p]
const describe = (ds: DirEl[]) => list(ds.map((d) => `${dirName(d.p)} (${d.e})`))
const zwStars = (m: ZwMains) => (m.stars.length ? `${m.stars.join(' ')}${m.borrowed ? ' (borrowed from the opposite palace)' : ''}` : 'no main star')
const zwPalace = (p: PalaceName) => `${p} ${PALACE_TEXT[p].en}`
/** Cheiro's planets for the single numbers. */
const CHEIRO_PLANET: Record<number, string> = { 1: 'Sun', 2: 'Moon', 3: 'Jupiter', 4: 'Uranus', 5: 'Mercury', 6: 'Venus', 7: 'Neptune', 8: 'Saturn', 9: 'Mars' }

export const EN: TogetherWords = {
  list,
  couldNot: (msg) => `Could not summarise: ${msg}`,
  bazi: {
    dm: 'Day Master 日主',
    dmValue: (stem, polarity, el) => `${stem}, ${polarity.toLowerCase()} ${el}`,
    strength: 'Strength 旺衰',
    strengthValue: (label, percent) => `${label} (${Math.round(percent)}% support)`,
    useful: 'Useful elements 喜用',
    unhelpful: 'Unhelpful elements 忌',
    elements: list,
    luck: 'Luck pillar now 大運',
    luckValue: (o) => `${o.gz}, ${o.start} to ${o.end}: ${o.verdict}`,
  },
  ziwei: {
    noTime: 'Zi Wei Dou Shu needs the birth time.',
    stars: zwStars,
    life: '命宮 Life palace',
    lifeValue: (gz, m) => `${gz}: ${zwStars(m)}`,
    body: '身宮 Body palace',
    palace: zwPalace,
    bureau: '五行局 Bureau',
    bureauValue: (b) => `${b.name} (${b.en})`,
    decade: '大限 Decade now',
    decadeValue: (o) => `${zwPalace(o.palace)} palace${o.start ? `, ages ${o.start} to ${o.end}` : ' (childhood rule)'}: ${zwStars(o.m)}`,
    year: '流年 This year',
    yearValue: (gz, p) => `${gz} year in the ${zwPalace(p)} palace`,
  },
  flyingstars: {
    gua: '命卦 Gua number',
    guaValue: (kua, group) => `${kua}, ${KUA_TEXT[kua].trigram}, ${group} group`,
    good: 'Good directions',
    avoid: 'Directions to avoid',
    mansions: (xs) => xs.map(({ dir, m }) => `${PALACE_EN[dir]} (${MANSION_TEXT[m].zh} ${MANSION_TEXT[m].en})`).join(', '),
    home: 'Home',
    noHome: 'No home added yet. Add one in the Feng shui section for its Flying Star chart.',
  },
  ninestar: {
    main: '本命星 Main star',
    month: '月命星 Month star',
    star: (s) => starName(s),
    tilt: '傾斜 Tilt palace',
    tiltValue: (p) => (p ? `${PALACE_JA[p]} (${PALACE_EN[p]})` : 'none (both stars are 五黄)'),
    dirs: (y) => `Good directions for moves and travel in ${y}`,
    dirsValue: (ps) => (ps.length ? list(ps.map((p) => PALACE_EN[p])) : 'none this year; stay close to home for big moves'),
  },
  saju: {
    day: '일주 Day pillar',
    strength: '신강/신약 Strength',
    useful: '용신 Useful element',
    usefulValue: (o) => `${elKo(o.yongsin)} by ${o.method}; 희신 ${elKo(o.huisin)}, 기신 ${elKo(o.gisin)}`,
    luck: '대운 Luck now',
    luckValue: (o) => `${o.gz}, ${o.start} to ${o.end}: ${VERDICT_KO[o.verdict]}`,
    samjae: '삼재 Three troubles',
    samjaeValue: (a, b) => `${a} to ${b}`,
  },
  thai: {
    born: 'Born on',
    bornValue: (p) => `${WEEKDAY_TEXT[p].day} (${DAY_PLANET_EN[p]}), lucky colour ${WEEKDAY_TEXT[p].colour}`,
    rising: 'ลัคนา Rising sign',
    moon: 'Moon',
    sign: (s) => `${THAI_SIGN_EN[s]}`,
    maha: 'มหาทักษา Life period',
    mahaValue: (p, a, b) => `${DAY_PLANET_EN[p]} period, ${thaiDate(a)} to ${thaiDate(b)}`,
    animal: 'Year animal',
    animalValue: (en, th) => `${en} (ปี${th})`,
  },
  vedic: {
    lagna: (known) => (known ? 'Lagna (rising sign)' : 'Chandra lagna (Moon as first house)'),
    sign: (s) => `${RASHI[s]} (${VEDIC_SIGN_EN[s]})`,
    nak: 'Moon nakshatra',
    nakValue: (n, s) => `${NAKSHATRAS[n]}, in ${RASHI[s]}`,
    dasha: 'Dasha now',
    dashaValue: (maha, antar, end) => `${maha}–${antar}, until ${fmtDate(end)}`,
    sadeSati: 'Sade Sati',
    sadeSatiNow: (end) => `running until ${fmtDate(end)}`,
    sadeSatiNext: (start, end) => `next from ${fmtDate(start).slice(0, 7)} to ${fmtDate(end).slice(0, 7)}`,
  },
  western: {
    sun: 'Sun',
    moon: 'Moon',
    rising: 'Rising sign',
    ruler: 'Chart ruler',
    strongest: 'Strongest element',
    sign: (s) => s,
    point: (p) => p,
    element: (e) => e,
  },
  numerology: {
    lifePath: 'Life Path',
    expression: 'Expression',
    birthday: 'Birthday number',
    year: (y) => `Personal Year ${y}`,
    cheiro: 'Cheiro birth number',
    cheiroValue: (n) => `${n}, ${CHEIRO_SINGLE[n].split(':')[0]}`,
  },
  notes: {
    dirAgreeTitle: 'Directions: Bazi and Feng shui agree',
    dirAgree: (o) =>
      `Your Bazi useful elements (${list(o.fav)}) belong to the ${describe(o.meet)}, and these are good directions for Gua ${o.kua} too. Facing, sitting or sleeping towards them is backed by both arts.`,
    dirPartlyTitle: 'Directions: partly the same',
    dirPartly: (o) =>
      `Bazi and Feng shui agree on the ${describe(o.meet)}. They part on the ${describe(o.clash)}: your useful element lives there, but it is a weak direction for Gua ${o.kua}. Use the shared direction first.`,
    dirDifferTitle: 'Directions: Bazi and Feng shui differ',
    dirDiffer: (o) =>
      `Your Bazi useful elements (${list(o.fav)}) belong to the ${describe(o.clash)}, but these are weak directions for Gua ${o.kua}, whose good directions are ${list(o.good.map(dirName))}. Many teachers settle this by using the Gua directions for where you face and sleep, and bringing in the useful elements through colour, materials, work and surroundings instead.`,
    trigramTitle: 'Your trigram and your useful elements',
    trigram: (o) =>
      `Gua ${o.kua} is the ${KUA_TEXT[o.kua].trigram.split(',')[0]} trigram, of ${o.el}. In Bazi ${o.el} is ${o.state === 'useful' ? 'one of your useful elements, so your own direction (伏位) suits you doubly' : o.state === 'unhelpful' ? 'an element you already have too much of, so lean on the other good directions more than your own trigram\'s' : 'neither useful nor harmful'}.`,
    lifeStarsTitle: 'Life palace stars and Bazi elements',
    lifeStars: (o) => {
      const desc = (xs: MainStar[]) => list(xs.map((st) => `${st} (${MAIN_STAR_TEXT[st].element})`))
      const { good, bad } = o
      return `Your Zi Wei Life palace ${o.borrowed ? 'borrows' : 'holds'} ${desc(o.all)}. ${good.length ? `${desc(good)} ${good.length > 1 ? 'carry' : 'carries'} a Bazi useful element, so this side of your nature works for you.` : ''} ${bad.length ? `${desc(bad)} ${bad.length > 1 ? 'carry' : 'carries'} an element Bazi says you have enough of, so that side needs a lighter touch.` : ''}`
        .replace(/\s+/g, ' ')
        .trim()
    },
    stageTitle: 'This stage of life, two ways',
    stage: (o) =>
      `Bazi: the ${o.gz} luck pillar (${o.start} to ${o.end}) reads as ${o.verdict} for you. Zi Wei: your decade runs through the ${zwPalace(o.palace)} palace (${PALACE_TEXT[o.palace].theme}), with ${zwStars(o.m)}.${o.ji ? ` This year's 化忌 (the year's trouble spot) falls in your ${zwPalace(o.ji)} palace.` : ''} Bazi says how favourable the stage is; Zi Wei says which part of life it centres on.`,
    elementTitle: 'Across traditions: your element',
    element: (o) =>
      `Your main star ${o.ja} is ${o.nsEl}, from your birth year. Your Chinese Bazi Day Master ${o.stem}, from your birth day, is ${o.dm}. ${o.nsEl === o.dm ? 'Both arts give you the same element, so its qualities are strong in you.' : 'Nine Star Ki speaks of your outer, year-born nature and Bazi of your inner self, so both elements show in you.'}`,
    nsDirsTitle: (y) => `Across traditions: directions in ${y}`,
    nsDirs: (o) =>
      o.both.length
        ? `This year's good Nine Star Ki directions for travel and moves include the ${list(o.both.map(dirName))}, which are also good for your Chinese Feng shui Gua ${o.kua}. A move or trip that way has both on its side.`
        : `This year's Nine Star Ki directions and your Chinese Feng shui Gua ${o.kua} directions do not overlap. Nine Star Ki is for travel and moves in this year; the Gua directions are for the way you face and sleep, all your life.`,
    sajuTitle: 'Across traditions: Saju and Chinese Bazi',
    saju: (o) =>
      `Saju reads the same eight characters as Bazi. Its 용신 (useful element) is ${elKo(o.yongsin)}, found by ${o.method === '조후' ? '조후 (climate balance)' : '억부 (strengthen or weaken)'}. Bazi's useful elements are ${list(o.fav)}. ${o.agree ? 'The two agree.' : 'They differ because Saju lets the season decide in summer and winter months; both views are classical.'}`,
    sajuLuckTitle: 'Across traditions: luck now',
    sajuLuck: (o) =>
      `The Korean 대운 ${o.gzKo} reads as ${VERDICT_KO[o.verdictKo]}; the Chinese luck pillar ${o.gz} reads as ${o.verdict}. ${o.verdictKo === o.verdict ? 'They agree.' : 'They weigh it differently because Saju measures it against its 용신.'}`,
    risingTitle: `Across traditions: rising sign`,
    rising: (o) =>
      `Thai astrology puts your ลัคนา in ${THAI_SIGN_EN[o.thai]}; Vedic astrology puts your lagna in ${VEDIC_SIGN_EN[o.vedic]}. ${o.thai === o.vedic ? `The ${o.from === 'thai' ? 'Indian Vedic' : 'Thai'} chart agrees.` : 'They differ because Thai astrology uses the สุริยยาตร์ star positions and Vedic the Lahiri ayanamsa, a few degrees apart, which matters near a sign edge.'}`,
    moonTitle: 'Across traditions: Moon sign',
    moon: (o) =>
      `Your Moon is in ${THAI_SIGN_EN[o.thai]} in the Thai chart and ${VEDIC_SIGN_EN[o.vedic]} in the Vedic chart${o.thai === o.vedic ? ', so both read your feelings the same way' : ''}.`,
    westernTitle: (o) => `Your ${o.what === 'lifePath' ? 'Life Path' : 'Cheiro birth number'} ${o.single} and ${o.planet}`,
    western: (o) => {
      const links = o.links.map((l) =>
        l.kind === 'sun' ? `it rules your Sun sign ${l.sign}` : l.kind === 'ruler' ? 'it is your chart ruler' : `it is strong in ${l.sign} (${l.own ? 'its own sign' : 'exalted'})`,
      )
      return `Cheiro links ${o.single} to ${o.planet}. In your birth chart ${o.planet} is in ${o.sign}${o.house ? `, house ${o.house}` : ''}${o.dignity === 'detriment' || o.dignity === 'fall' ? ` (in ${o.dignity}, so its gifts come with effort)` : ''}. ${links.length ? `Astrology backs the number up: ${list(links)}.` : 'Read the number’s themes through that placement.'}`
    },
  },
}

/** Cheiro's planet for a single number, as a Point the western word sets know. */
export const cheiroPlanet = (n: number) => CHEIRO_PLANET[n] as Point

export const TOGETHER_WORDS: Record<Lang, TogetherWords> = { en: EN, th: TH }
