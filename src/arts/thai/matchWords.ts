// Thai astrology's words on the Compatibility page. match/words.ts and match/plainView.ts
// take these fields into their word sets (MatchWords, MatchPlainWords).
import { DAY_PLANET_EN, DAY_PLANET_TH, SIGN_EN as THAI_SIGN_EN, S } from './thai.ts'

export type TaksaPlace = (typeof S.TAKSA_PLACES)[number]
export type PairKind = 'mit' | 'sompon' | 'thatu' | 'sattru'
export type SignKind = 'kum' | 'trikon' | 'yok' | 'leng' | 'hard' | 'next'

export interface ThaiMatchWords {
  place: Record<TaksaPlace, { en: string; text: string }>
  pair: Record<PairKind, string>
  bornOn: (pa: S.DayPlanet, pb: S.DayPlanet) => string
  sameDay: (head: string) => string
  pairLine: (head: string, pairTh: string, pair: string) => string
  taksa: (me: string, other: string, place: TaksaPlace) => string
  signHead: (label: string, a: string, sa: number, b: string, sb: number) => string
  sign: Record<SignKind, (head: string) => string>
  risingSigns: string
  moonSigns: string
}

/** The plain words the page shows first, with the art's term kept apart. */
export interface ThaiMatchPlainWords {
  sameDay: (p: S.DayPlanet) => string
  bornTerm: (pa: S.DayPlanet, pb: S.DayPlanet) => string
  pair: Record<PairKind, string>
  pairTerm: (k: PairKind, pa: S.DayPlanet, pb: S.DayPlanet) => string
  taksa: Record<TaksaPlace, (me: string, other: string) => string>
  taksaTerm: (me: string, other: string, place: TaksaPlace) => string
  signWhere: { rising: string; moon: string }
  sign: Record<SignKind, string>
  signLine: (where: string, kind: string) => string
  signTerm: (rising: boolean, sa: number, sb: number, kind: SignKind) => string
}

export const THAI_MATCH_EN: ThaiMatchWords = {
  place: {
    บริวาร: { en: 'family and followers', text: 'part of the same circle' },
    อายุ: { en: 'life and health', text: 'a steady, everyday presence' },
    เดช: { en: 'power and standing', text: 'raises standing and confidence' },
    ศรี: { en: 'luck and charm', text: 'brings luck and good fortune' },
    มูละ: { en: 'roots and property', text: 'helps build a home base and savings' },
    อุตสาหะ: { en: 'effort and work', text: 'makes for hard work together' },
    มนตรี: { en: 'patrons and protection', text: 'protects, advises and backs up' },
    กาลกิณี: { en: 'misfortune', text: 'brings setbacks and quarrels, the worst place for a partner' },
  },
  pair: { mit: 'friends', sompon: 'a well-matched pair', thatu: 'the same element', sattru: 'enemies' },
  bornOn: (pa, pb) => `Born on ${DAY_PLANET_EN[pa]} (${DAY_PLANET_TH[pa]}) and ${DAY_PLANET_EN[pb]} (${DAY_PLANET_TH[pb]})`,
  sameDay: (head) => `${head}: the same birth day, so you think alike.`,
  pairLine: (head, th, pair) => `${head}: ${th}, the two planets are ${pair}.`,
  taksa: (me, o, place) => `In ${me}'s ทักษา, ${o}'s birth day falls on ${place} (${THAI_MATCH_EN.place[place].en}): ${o} ${THAI_MATCH_EN.place[place].text}.`,
  signHead: (label, a, sa, b, sb) => `${label}: ${a} ${THAI_SIGN_EN[sa]} (${S.SIGN_TH[sa]}), ${b} ${THAI_SIGN_EN[sb]} (${S.SIGN_TH[sb]})`,
  sign: {
    kum: (h) => `${h}, the same sign (กุม): alike in outlook.`,
    trikon: (h) => `${h}, in ตรีโกณ (trine, five signs apart): the easiest harmony.`,
    yok: (h) => `${h}, in โยค (three signs apart): helpful and friendly.`,
    leng: (h) => `${h}, facing each other (เล็ง): strong attraction with some tension.`,
    hard: (h) => `${h}, six and eight signs apart: a hard angle that brings friction.`,
    next: (h) => `${h}, next to each other (two and twelve): little in common.`,
  },
  risingSigns: 'Rising signs (ลัคนา)',
  moonSigns: 'Moon signs (the rising sign needs both birth times)',
}

const WEEKDAY: Record<S.DayPlanet, string> = { 1: 'Sunday', 2: 'Monday', 3: 'Tuesday', 4: 'Wednesday', 5: 'Thursday', 6: 'Friday', 7: 'Saturday', 8: 'Wednesday night' }
export const SIGN_TERM: Record<SignKind, string> = { kum: 'กุม', trikon: 'ตรีโกณ', yok: 'โยค', leng: 'เล็ง', hard: '6/8', next: '2/12' }

export const THAI_MATCH_PLAIN_EN: ThaiMatchPlainWords = {
  sameDay: (p) => `You were both born on a ${WEEKDAY[p]}, so you think alike.`,
  bornTerm: (pa, pb) => `born on ${DAY_PLANET_TH[pa]} and ${DAY_PLANET_TH[pb]}`,
  pair: {
    mit: 'Your birth days make a friendly pair: you help each other.',
    sompon: 'Your birth days make a well-matched pair: each of you makes the other stronger.',
    thatu: 'Your birth days share an element, so you work together easily.',
    sattru: 'Your birth days make an enemy pair: you can rub each other up the wrong way.',
  },
  pairTerm: (k, pa, pb) => `${S.PAIR_TH[k]}: ${WEEKDAY[pa]} ${DAY_PLANET_TH[pa]}, ${WEEKDAY[pb]} ${DAY_PLANET_TH[pb]}`,
  taksa: {
    บริวาร: (me, o) => `${o} is part of ${me}'s inner circle.`,
    อายุ: (me, o) => `${o} is a steady, everyday presence for ${me}.`,
    เดช: (me, o) => `${o} lifts ${me}'s standing and confidence.`,
    ศรี: (me, o) => `${o} brings ${me} luck and good fortune.`,
    มูละ: (me, o) => `${o} helps ${me} build a home and savings.`,
    อุตสาหะ: (me, o) => `${o} and ${me} work hard together.`,
    มนตรี: (me, o) => `${o} protects, advises and backs ${me}.`,
    กาลกิณี: (me, o) => `${o} can bring ${me} setbacks and quarrels. By the Thai birth-day rules this is the worst spot.`,
  },
  taksaTerm: (me, o, place) => `ทักษา: ${o}'s birth day is ${me}'s ${place}`,
  signWhere: { rising: 'In how you come across', moon: 'In your feelings' },
  sign: {
    kum: 'you are alike',
    trikon: 'you get on very easily',
    yok: 'you are friendly and helpful to each other',
    leng: 'there is a strong pull, with some tension',
    hard: 'your styles grate, so expect friction',
    next: 'you have little in common',
  },
  signLine: (where, kind) => `${where}, ${kind}.`,
  signTerm: (rising, sa, sb, k) =>
    `${rising ? 'ลัคนา rising signs' : 'Moon signs (the rising sign needs both birth times)'}: ${THAI_SIGN_EN[sa]} ${S.SIGN_TH[sa]} + ${THAI_SIGN_EN[sb]} ${S.SIGN_TH[sb]}, ${SIGN_TERM[k]}`,
}
