// The shapes of the words in words.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { PalaceName } from '../arts/ziwei/chart.ts'
import type { DayPlanet } from '../arts/thai/thai.ts'
import type { Sign } from '../astro/ephemeris.ts'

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
