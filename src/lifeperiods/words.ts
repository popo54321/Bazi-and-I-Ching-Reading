// Words for the Life periods view on the Readings page: every art's long stretches of life side
// by side. Each stretch leads with everyday words, and the art's own term goes in a grey note.
// English is here; Thai is in words.th.ts. Short themes reuse the arts' plain sets where they
// have one (Bazi's godShort, the Vedic planetPlain, numerology's shortTheme, Nine Star Ki's
// PERIOD_PLAIN); the rest are written here.
import type { PalaceName } from '../systems/ziwei/ziwei'
import type { DayPlanet } from '../systems/thai/thai'
import type { Sign } from '../astro/ephemeris'
import type { Lang } from '../i18n/lang'
import { TH } from './words.th'

export type LpArt = 'bazi' | 'saju' | 'ziwei' | 'vedic' | 'numerology' | 'western' | 'thai' | 'ninestar'
export type LpTone = 'good' | 'mixed' | 'hard' | 'rest' | 'neutral'

export interface LpWords {
  title: [string, string]
  intro: string
  /** The art's name, what its stretches are in plain words, and its own word for them. */
  art: Record<LpArt, { name: string; kind: string; term: string }>
  tone: Record<Exclude<LpTone, 'neutral'>, string>
  /** Two halves of a Chinese ten-year stretch, from the stem and the branch. */
  halves: (a: string, b: string) => string
  /** Zi Wei: the part of life a ten-year stretch is about. */
  focus: Record<PalaceName, string>
  /** Thai ดาวเสวยอายุ: what each planet's chapter is about, in a few words. */
  maha: Record<DayPlanet, string>
  /** Western: the mood of the years while the progressed Sun is in a sign. */
  sign: Record<Sign, string>
  years: (from: number, to: number) => string
  now: (plain: string, years: string) => string
  next: (plain: string, from: number) => string
  inYear: (y: number) => string
  nextGood: (plain: string, y: number) => string
  notYet: (from: number) => string
  noTime: string
  none: string
  timeline: string
  age: (a: number) => string
  nowMark: string
  scroll: string
  terms: {
    bazi: (gz: string) => string
    saju: (gz: string) => string
    ziwei: (palace: PalaceName) => string
    vedic: (lord: string) => string
    numerology: (i: number, n: number) => string
    western: (sign: Sign) => string
    thai: (p: DayPlanet) => string
    ninestar: (palace: string, luck: string) => string
  }
}

const THAI_PLANET: Record<DayPlanet, [string, string]> = {
  1: ['อาทิตย์', 'Sun'], 2: ['จันทร์', 'Moon'], 3: ['อังคาร', 'Mars'], 4: ['พุธ', 'Mercury'],
  5: ['พฤหัสบดี', 'Jupiter'], 6: ['ศุกร์', 'Venus'], 7: ['เสาร์', 'Saturn'], 8: ['ราหู', 'Rahu'],
}

export const EN: LpWords = {
  title: ['Life periods', 'every art’s long periods side by side'],
  intro:
    'Most arts split a life into long stretches, each with its own theme. Here they are side by side, from your birth onwards, with the stretch you are in now marked. The arts count in different ways, so their stretches start and end in different years.',
  art: {
    bazi: { name: 'Bazi', kind: 'ten-year stretches', term: '大運' },
    saju: { name: 'Korean Saju', kind: 'ten-year stretches', term: '대운 大運' },
    ziwei: { name: 'Zi Wei Dou Shu', kind: 'ten-year stretches', term: '大限' },
    vedic: { name: 'Hindu astrology', kind: 'chapters, each ruled by a planet', term: 'Vimshottari mahadasha' },
    numerology: { name: 'Numerology', kind: 'four big chapters', term: 'pinnacles' },
    western: { name: 'Western astrology', kind: 'long moods, about thirty years each', term: 'progressed Sun' },
    thai: { name: 'Thai astrology', kind: 'chapters, each ruled by a planet', term: 'ดาวเสวยอายุ, มหาทักษา' },
    ninestar: { name: 'Nine Star Ki', kind: 'a round of nine years', term: '九星 nine-year cycle' },
  },
  tone: { good: 'goes your way', mixed: 'mixed', hard: 'takes extra effort', rest: 'a resting year' },
  halves: (a, b) => (a === b ? a : `${a}, then ${b}`),
  focus: {
    命宮: 'yourself and your path', 兄弟: 'brothers, sisters and close friends', 夫妻: 'love and partnership',
    子女: 'children and creative work', 財帛: 'money', 疾厄: 'health', 遷移: 'travel and life away from home',
    交友: 'friends and colleagues', 官祿: 'work and career', 田宅: 'home and property',
    福德: 'peace of mind and enjoyment', 父母: 'parents and people above you',
  },
  maha: {
    1: 'standing and recognition', 2: 'home and feelings', 3: 'action and courage', 4: 'study, trade and travel',
    5: 'growth and good teachers', 6: 'love, money and comfort', 7: 'hard work that lasts', 8: 'ambition and sudden change',
  },
  sign: {
    Aries: 'bold new starts', Taurus: 'building security', Gemini: 'learning and talking', Cancer: 'home and family',
    Leo: 'confidence and being seen', Virgo: 'work and getting things right', Libra: 'partnership and fairness',
    Scorpio: 'deep change', Sagittarius: 'travel and big ideas', Capricorn: 'ambition and responsibility',
    Aquarius: 'freedom and friends', Pisces: 'dreams and caring for others',
  },
  years: (from, to) => `${from} to ${to}`,
  now: (plain, years) => `Now: ${plain}, ${years}.`,
  next: (plain, from) => `Next: ${plain}, from ${from}.`,
  inYear: (y) => `in ${y}`,
  nextGood: (plain, y) => `Next good year: ${y}, ${plain}.`,
  notYet: (from) => `The first stretch starts in ${from}.`,
  noTime: 'Needs a birth time.',
  none: 'Nothing to show for this person.',
  timeline: 'Timeline of every art’s life periods',
  age: (a) => `age ${a}`,
  nowMark: 'now',
  scroll: 'Slide the timeline sideways to see the rest of your life.',
  terms: {
    bazi: (gz) => `大運 ${gz}`,
    saju: (gz) => `대운 ${gz}`,
    ziwei: (p) => `大限 ${p}`,
    vedic: (lord) => `${lord} mahadasha`,
    numerology: (i, n) => `pinnacle ${i}, number ${n}`,
    western: (s) => `progressed Sun in ${s}`,
    thai: (p) => `ดาวเสวย ${THAI_PLANET[p][0]} (${THAI_PLANET[p][1]})`,
    ninestar: (palace, luck) => `${palace} ${luck}`,
  },
}

export const LP_WORDS: Record<Lang, LpWords> = { en: EN, th: TH }
