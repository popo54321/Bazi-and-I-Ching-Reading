// The shapes of the words in togetherWords.ts, as types only. The Thai words import them
// from here, so the English and Thai files no longer import each other.
import type { Point, Sign } from '../astro/ephemeris'
import type { Verdict } from '../arts/bazi/flow'
import type { Element, Stem } from '../core/ganzhi'
import type { Palace, Star } from '../arts/flyingstars/flyingstars'
import type { FlyingStarsTogetherWords } from '../arts/flyingstars/togetherWords'
import type { NineStarTogetherWords } from '../arts/ninestar/togetherWords'
import type { NumerologyTogetherWords } from '../arts/numerology/togetherWords'
import type { SajuTogetherWords } from '../arts/saju/togetherWords'
import type { ThaiTogetherWords } from '../arts/thai/togetherWords'
import type { VedicTogetherWords } from '../arts/vedic/togetherWords'
import type { Dignity, ElementW } from '../arts/western/western'
import type { BaziTogetherWords } from '../arts/bazi/togetherWords'
import type { ZiweiTogetherWords, ZwMains } from '../arts/ziwei/togetherWords'
import type { PalaceName } from '../arts/ziwei/chart'
import type { MainStar } from '../arts/ziwei/stars'

/** A direction with the element that lives there. */
export interface DirEl {
  p: Palace
  e: Element
}

export type WesternLink = { kind: 'sun'; sign: Sign } | { kind: 'ruler' } | { kind: 'strong'; sign: Sign; own: boolean }

export interface TogetherWords {
  list: (xs: string[]) => string
  couldNot: (msg: string) => string
  bazi: BaziTogetherWords
  ziwei: ZiweiTogetherWords
  flyingstars: FlyingStarsTogetherWords
  ninestar: NineStarTogetherWords
  saju: SajuTogetherWords
  thai: ThaiTogetherWords
  vedic: VedicTogetherWords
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
  numerology: NumerologyTogetherWords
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
