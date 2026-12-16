// The words of the Compatibility page, kept apart from the matching rules (ROADMAP step 10).
// EN is the English; words.th.ts holds the Thai in the same shape. Weights and tones stay in
// east.ts and each art's match.ts: only the text lives here.
import { NUMEROLOGY_MATCH_EN } from '../arts/numerology/matchWords.ts'
import { THAI_MATCH_EN } from '../arts/thai/matchWords.ts'
import { VEDIC_MATCH_EN } from '../arts/vedic/matchWords.ts'
import { ZIWEI_MATCH_EN } from '../arts/ziwei/matchWords.ts'
import { NINESTAR_MATCH_EN } from '../arts/ninestar/matchWords.ts'
import { FLYINGSTARS_MATCH_EN } from '../arts/flyingstars/matchWords.ts'
import type { Lang } from '../i18n/lang.ts'
import { SAJU_MATCH_EN } from '../arts/saju/matchWords.ts'
import { BAZI_MATCH_EN } from '../arts/bazi/matchWords.ts'
import { TH } from './words.th.ts'
import { andList as list } from '../core/text/index.ts'
import type { MatchWords } from './words.types.ts'

export type { MatchWords } from './words.types.ts'

export type { BranchKind } from './kinds.ts'

export const EN: MatchWords = {
  list,
  artName: { bazi: 'Bazi', ziwei: 'Zi Wei', flyingstars: 'Feng shui', ninestar: 'Nine Star Ki', saju: 'Korean', thai: 'Thai', vedic: 'Hindu', western: 'Western', numerology: 'Numerology' },
  method: {
    bazi: 'day masters, the useful elements each brings the other, and the day and year branches',
    ziwei: 'each person’s birth-year 四化 flying into the other’s palaces',
    flyingstars: 'the two Ming Gua numbers in the Eight Mansions',
    ninestar: 'the elements of the two main stars and the two month stars',
    saju: '겉궁합 by the year animals, 속궁합 by the day pillars, and each person’s 용신',
    thai: 'the birth-day planets as a Thai pair, each one’s place in the other’s ทักษา, and the rising signs',
    vedic: 'Ashtakoota, the 36-point match of the two Moons, and Mangal dosha',
    vedicWork: 'the working kootas of the two Moons',
    western: 'synastry: Sun, Moon, Venus, Mars and the rising sign across the two charts',
    westernWork: 'synastry: Sun, Mercury, Jupiter, Saturn and the career point across the two charts',
    vedicKin: 'the kootas that describe temperament and goodwill between the two Moons',
    westernKin: 'synastry: Sun, Moon, Mercury, Jupiter and Saturn across the two charts',
    numerology: 'Life Path and birthday numbers, name numbers where saved, and this year’s Personal Years',
  },
  headline: {
    good: { love: 'A good match', business: 'A good working match', coworker: 'Easy to work with', friend: 'Natural friends', parent: 'A warm parent and child bond', siblings: 'Close as siblings' },
    mixed: { love: 'Some ease, some effort', business: 'Workable with clear roles', coworker: 'Fine with clear roles', friend: 'Good friends with some give and take', parent: 'Loving, with some friction', siblings: 'Close, with the usual rivalry' },
    hard: { love: 'A demanding match', business: 'A hard working match', coworker: 'Hard to work side by side', friend: 'A friendship that takes effort', parent: 'A bond that takes patience', siblings: 'Siblings who clash easily' },
  },
  skip: { unread: 'could not be read', needsTime: 'needs at least one birth time' },

  ...BAZI_MATCH_EN,

  ...SAJU_MATCH_EN,

  ...ZIWEI_MATCH_EN,

  ...FLYINGSTARS_MATCH_EN,

  ...THAI_MATCH_EN,

  ...VEDIC_MATCH_EN,

  ...NINESTAR_MATCH_EN,

  point: (k) => (k === 'Ascendant' ? 'rising sign' : k === 'Midheaven' ? 'Midheaven (career point)' : k),
  aspectVerb: { Conjunction: 'meets', Opposition: 'faces', Trine: 'flows with', Square: 'squares', Sextile: 'helps', Quincunx: 'is awkward with' },
  aspectName: (n) => n.toLowerCase(),
  contact: (a, pa, verb, b, pb, name, orb) => `${a}'s ${pa} ${verb} ${b}'s ${pb} (${name}, ${orb}° from exact).`,
  lighter: (n, easy) => `${n} lighter contacts, ${easy ? 'mostly easy' : 'mostly tense'} on balance.`,
  sameElement: (body, el) => `Both ${body}s are in ${el} signs: the same ${body === 'Sun' ? 'drive' : 'emotional needs'}.`,
  complement: (body, x, y) => `${body}s in ${x} and ${y} signs, elements that feed each other.`,
  fewContacts: 'Few close contacts between the two charts: the bond depends more on shared aims than on chemistry.',
  noTimes: 'Without both birth times the Moon can be a few degrees out and the rising sign is left out.',

  ...NUMEROLOGY_MATCH_EN,
}

export const MATCH_WORDS: Record<Lang, MatchWords> = { en: EN, th: TH }
