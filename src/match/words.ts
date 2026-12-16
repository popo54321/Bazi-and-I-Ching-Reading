// The words of the Compatibility page, kept apart from the matching rules (ROADMAP step 10).
// EN is the English; words.th.ts holds the Thai in the same shape. Weights and tones stay in
// east.ts, south.ts and west.ts: only the text lives here.
import type { Aspect } from '../systems/western/western'
import type { MansionStar } from '../systems/flyingstars/flyingstars'
import { MANSION_TEXT } from '../systems/flyingstars/texts'
import { PALACE_EN, STARS, type Palace, type Relation, type Star } from '../systems/ninestar/ninestar'
import { PALACE_TEXT } from '../systems/ziwei/texts'
import type { PalaceName } from '../systems/ziwei/ziwei'
import { THEME } from '../systems/numerology/texts'
import { BRANCH_INFO, ELEMENT_CN, TEN_GOD_EN, type Branch, type Element, type TenGod } from '../shared/ganzhi'
import { DAY_PLANET_EN, DAY_PLANET_TH, SIGN_EN as THAI_SIGN_EN, S } from '../systems/thai/thai'
import { NAKSHATRAS, RASHI, SIGN_EN as V_SIGN_EN, type Graha } from '../systems/vedic/vedic'
import { TARAS } from '../systems/vedic/panchang'
import type { Lang } from '../i18n/lang'
import { elKo } from '../systems/saju/korean'
import { TH } from './words.th'
import type { Bond, MatchTone, Purpose } from './types'
import { andList as list } from '../core/text'

export type BranchKind = 'same' | 'combine' | 'trine' | 'clash' | 'harm' | 'punish' | 'destroy' | 'wonjin' | 'none'
export type TaksaPlace = (typeof S.TAKSA_PLACES)[number]
export type PairKind = 'mit' | 'sompon' | 'thatu' | 'sattru'
export type SignKind = 'kum' | 'trikon' | 'yok' | 'leng' | 'hard' | 'next'
export type KootaId = 'Varna' | 'Vashya' | 'Tara' | 'Yoni' | 'Graha Maitri' | 'Gana' | 'Bhakoot' | 'Nadi'
export type ArtKey = 'bazi' | 'ziwei' | 'flyingstars' | 'ninestar' | 'saju' | 'thai' | 'vedic' | 'western' | 'numerology'
type GodLines = Record<TenGod, (head: string, me: string, other: string) => string>

export const VARNA = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'] as const
export const VASHYA = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'] as const
const VASHYA_EN = ['four-footed', 'human', 'water', 'wild', 'insect'] as const
export const YONI = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'] as const
export const GANA = ['Deva', 'Manushya', 'Rakshasa'] as const
const GANA_EN = ['divine', 'human', 'fierce'] as const
export const NADI = ['Adi', 'Madhya', 'Antya'] as const

export interface MatchWords {
  list: (xs: string[]) => string
  /** The art's name on the page and in "left out". */
  artName: Record<ArtKey, string>
  method: Record<ArtKey, string> & { vedicWork: string; westernWork: string; vedicKin: string; westernKin: string }
  headline: Record<MatchTone, Record<Purpose, string>>
  skip: { unread: string; needsTime: string }

  // Bazi
  branch: Record<BranchKind, string>
  animal: (b: Branch) => string
  element: (e: Element) => string
  stemCombine: (x: string, y: string, made: string) => string
  stemClash: (x: string, y: string) => string
  godHead: (me: string, other: string, g: TenGod) => string
  wifeMain: (head: string) => string
  wife: (head: string) => string
  husbandMain: (head: string) => string
  husband: (head: string) => string
  godLove: GodLines
  godWork: GodLines
  godKin: GodLines
  supplyGood: (other: string, me: string, el: string) => string
  supplyBad: (other: string, me: string, el: string) => string
  dayBranches: (x: string, y: string, love: boolean, rel: string) => string
  yearAnimals: (x: string, y: string, rel: string) => string
  baziNone: string

  // Saju
  yong: (other: string, e: Element, me: string) => string
  hui: (other: string, e: Element, me: string) => string
  gi: (other: string, e: Element, me: string) => string
  gu: (other: string, e: Element, me: string) => string
  outer: (x: string, y: string, group: string | null) => string
  innerStem: (x: string, y: string) => string
  innerBranch: (love: boolean, x: string, y: string, group: string) => string

  // Nine Star Ki
  starName: (s: Star) => string
  rel: Record<Relation, (a: string, b: string) => string>
  starLine: (label: string, x: string, y: string, rel: string) => string
  mainStars: string
  monthStars: string

  // Zi Wei
  palaceGloss: (p: PalaceName) => string
  hua: Record<'祿' | '權' | '科' | '忌', string>
  where: (me: string, p: PalaceName) => string
  fly: (other: string, stem: string, star: string, hua: string, huaWord: string, where: string) => string
  jiMing: (other: string, me: string) => string
  luKey: (other: string, me: string) => string
  mingOn: (other: string, me: string, p: PalaceName) => string
  oneWay: (name: string) => string

  // Feng shui
  mansionMeet: (a: string, ka: number, b: string, kb: number, m: MansionStar) => string
  sameGroup: (group: 'East' | 'West') => string
  diffGroup: (a: string, ga: 'East' | 'West', b: string, gb: 'East' | 'West') => string
  sharedDirs: (bond: Bond, dirs: Palace[]) => string
  noShared: string

  // Thai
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

  // Hindu
  kootaName: (k: KootaId) => string
  varna: (b: number, g: number) => string
  vashya: (b: number, g: number) => string
  tara: (b: number, g: number) => string
  yoni: (b: number, g: number) => string
  maitri: (b: Graha, g: Graha) => string
  gana: (b: number, g: number) => string
  bhakoot: (n: number) => string
  nadi: (b: number, g: number) => string
  moonStars: (boy: string, nb: number, sb: number, girl: string, ng: number, sg: number) => string
  groomSide: (boy: string) => string
  kootaLine: (name: string, got: string, max: number, text: string) => string
  nadiDosha: string
  bhakootDosha: string
  gunaHead: (total: string, level: 'excellent' | MatchTone) => string
  workHead: (got: string) => string
  workNote: string
  kinHead: (got: string) => string
  kinNote: string
  mangalBoth: string
  mangalOne: (has: string, not: string) => string

  // Western
  point: (k: Aspect['a']) => string
  aspectVerb: Record<Aspect['name'], string>
  aspectName: (n: Aspect['name']) => string
  contact: (a: string, pa: string, verb: string, b: string, pb: string, name: string, orb: string) => string
  lighter: (n: number, easy: boolean) => string
  sameElement: (body: 'Sun' | 'Moon', el: string) => string
  complement: (body: 'Sun' | 'Moon', x: string, y: string) => string
  fewContacts: string
  noTimes: string

  // Numerology
  numberHead: (what: string, a: string, na: string, b: string, nb: string) => string
  sameNumber: (head: string) => string
  sameFamily: (head: string, family: string) => string
  diffFamily: (head: string, x: number, y: number) => string
  numberLabel: { lifePath: string; birthday: string; expression: string; soul: string }
  addNames: (names: string[]) => string
  sameYear: (n: number, y: number) => string
  yearNote: (y: number, a: string, pa: number, b: string, pb: number) => string
}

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

  branch: {
    same: 'are the same branch: alike in rhythm and habits',
    combine: 'combine (六合): the closest bond two branches can make',
    trine: 'belong to one three-harmony group (三合): you pull in the same direction',
    clash: 'clash (六沖): opposite instincts, so expect sparks and sudden changes',
    harm: 'harm each other (六害): small hurts and misunderstandings build up',
    punish: 'punish each other (刑): friction that comes back unless it is talked through',
    destroy: 'break each other (破): plans get undone if you do not agree the details',
    wonjin: 'are 원진 (怨嗔): an old resentment pairing, quick irritation without a clear reason',
    none: 'have no special link: neither help nor harm',
  },
  animal: (b) => `${b} ${BRANCH_INFO[b].animal}`,
  element: (e) => `${e} ${ELEMENT_CN[e]}`,
  stemCombine: (x, y, made) => `The day masters ${x} and ${y} combine (天干五合, making ${made}): a natural pull towards each other.`,
  stemClash: (x, y) => `The day masters ${x} and ${y} clash (天干相沖): different instincts about how to act.`,
  godHead: (me, other, g) => `To ${me}, ${other}'s day master is ${TEN_GOD_EN[g]} ${g}`,
  wifeMain: (head) => `${head}, the textbook wife star for a man: steady care and a shared home.`,
  wife: (head) => `${head}, a wife star for a man: warm and generous, more freedom-loving.`,
  husbandMain: (head) => `${head}, the textbook husband star for a woman: respect, order and commitment.`,
  husband: (head) => `${head}, a husband star for a woman: strong attraction, with some pressure.`,
  godLove: {
    比肩: (h) => `${h}: equals and friends who understand each other.`,
    劫财: (h) => `${h}: equals who can compete, especially over money.`,
    食神: (h, me, o) => `${h}: ${me} enjoys looking after ${o}.`,
    伤官: (h, me, o) => `${h}: ${me} tends to correct ${o}, which can sting.`,
    偏财: (h, me) => `${h}: ${me} enjoys and manages the bond.`,
    正财: (h, me, o) => `${h}: ${me} feels responsible for ${o}.`,
    七杀: (h, me, o) => `${h}: ${o} pushes ${me} hard.`,
    正官: (h, me, o) => `${h}: ${o} brings order to ${me}'s life.`,
    偏印: (h, me, o) => `${h}: ${o} understands ${me} in an unusual, intuitive way.`,
    正印: (h, me, o) => `${h}: ${o} nurtures and protects ${me}.`,
  },
  godWork: {
    比肩: (h) => `${h}: equal partners with the same drive.`,
    劫财: (h) => `${h}: rivals over money and credit, so keep the accounts and roles clear.`,
    食神: (h, me, o) => `${h}: ${me}'s ideas and skills feed ${o}'s work.`,
    伤官: (h, me, o) => `${h}: ${me} challenges ${o}'s way of doing things.`,
    偏财: (h, me, o) => `${h}: ${me} can turn ${o}'s work into income, and leads.`,
    正财: (h, me, o) => `${h}: ${me} can rely on ${o} for steady results.`,
    七杀: (h, me, o) => `${h}: ${o} drives ${me} hard, with pressure and deadlines.`,
    正官: (h, me, o) => `${h}: ${o} brings structure and rules that ${me} follows.`,
    偏印: (h, _me, o) => `${h}: ${o} brings unusual know-how and backing.`,
    正印: (h, me, o) => `${h}: ${o} backs, teaches and protects ${me}.`,
  },
  godKin: {
    比肩: (h) => `${h}: equals who understand each other, like close friends or siblings.`,
    劫财: (h) => `${h}: equals who can compete for attention, credit or money.`,
    食神: (h, me, o) => `${h}: ${me} enjoys looking after ${o} and sharing good times.`,
    伤官: (h, me, o) => `${h}: ${me} is quick to criticise ${o}, so watch the tone.`,
    偏财: (h, me) => `${h}: ${me} takes the lead and keeps things lively.`,
    正财: (h, me, o) => `${h}: ${me} feels responsible for ${o} and takes care of practical things.`,
    七杀: (h, me, o) => `${h}: ${o} pushes ${me} hard and can feel overbearing.`,
    正官: (h, me, o) => `${h}: ${o} guides ${me} and sets the rules ${me} respects.`,
    偏印: (h, me, o) => `${h}: ${o} understands ${me} in an unusual, intuitive way.`,
    正印: (h, me, o) => `${h}: ${o} nurtures, teaches and protects ${me}.`,
  },
  supplyGood: (o, me, el) => `${o}'s chart is rich in ${el}, which ${me}'s chart needs: being together tops up what ${me} lacks.`,
  supplyBad: (o, me, el) => `${o}'s chart is rich in ${el}, which ${me}'s chart already has too much of: ${me} can feel crowded or drained.`,
  dayBranches: (x, y, love, rel) => `Day branches ${x} and ${y} (${love ? 'the spouse palace 夫妻宮, the most personal part of the chart' : 'how each of you is in private, day to day'}) ${rel}.`,
  yearAnimals: (x, y, rel) => `Birth-year animals ${x} and ${y} ${rel}.`,
  baziNone: 'No strong links or clashes between the two charts.',

  yong: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 용신 (the element that helps most): a strong support.`,
  hui: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 희신 (the helping element).`,
  gi: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 기신 (the element that works against): ${me} can feel worn down.`,
  gu: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 구신 (feeds what works against).`,
  outer: (x, y, g) => `겉궁합 (the outer match, by birth-year animal): ${x} and ${y} ${g === null ? 'have no special link' : `are ${g}`}.`,
  innerStem: (x, y) => `속궁합 (the inner match, by day pillar): the day stems ${x} and ${y} form 천간합 (天干合), a close natural bond.`,
  innerBranch: (love, x, y, g) => `속궁합: the day branches (${love ? 'the spouse seat 배우자궁' : 'the private self'}) ${x} and ${y} are ${g}.`,

  starName: (s) => `${STARS[s].ja} (${STARS[s].en})`,
  rel: {
    same: () => 'share an element (比和): easy and familiar, with the same blind spots',
    'supports-you': (a, b) => `are 相生, the best match in Nine Star Ki: ${b}'s element feeds ${a}'s`,
    'you-support': (a, b) => `are 相生, the best match in Nine Star Ki: ${a}'s element feeds ${b}'s`,
    'you-control': (a, b) => `are 相剋: ${a}'s element controls ${b}'s, so ${a} can dominate without meaning to`,
    'controls-you': (a, b) => `are 相剋: ${b}'s element controls ${a}'s, so ${a} can feel pressed`,
  },
  starLine: (label, x, y, rel) => `${label}: ${x} and ${y} ${rel}.`,
  mainStars: 'Main stars (本命星, how you meet the world)',
  monthStars: 'Month stars (月命星, your inner nature)',

  palaceGloss: (p) => PALACE_TEXT[p].en.toLowerCase(),
  hua: { 祿: 'blessing and money', 權: 'power', 科: 'reputation', 忌: 'trouble and worry' },
  where: (me, p) => `${me}'s ${p} palace (${PALACE_TEXT[p].en.toLowerCase()})`,
  fly: (o, stem, star, hua, word, where) => `${o}'s birth-year stem ${stem} turns ${star} into 化${hua} (${word}) in ${where}.`,
  jiMing: (o, me) => `${o} weighs on ${me} personally.`,
  luKey: (o, me) => `${o} brings ${me} luck where it counts.`,
  mingOn: (o, me, p) => `${o}'s 命宮 sits on ${me}'s ${p} palace (${PALACE_TEXT[p].en.toLowerCase()}): ${o} is the kind of person ${me}'s chart looks for there.`,
  oneWay: (name) => `Only ${name}'s birth time is known, so the stars are read one way only.`,

  mansionMeet: (a, ka, b, kb, m) => `${a} is Gua ${ka} and ${b} is Gua ${kb}: they meet as ${MANSION_TEXT[m].zh} (${MANSION_TEXT[m].en}), the star of ${MANSION_TEXT[m].text}.`,
  sameGroup: (g) => `Both are in the ${g} group, so the same directions suit you both.`,
  diffGroup: (a, ga, b, gb) => `${a} is in the ${ga} group and ${b} in the ${gb}: what suits one direction-wise rarely suits the other.`,
  sharedDirs: (bond, dirs) => `Directions good for both of you (for a shared ${{ love: 'bed head or sofa', work: 'desk or meeting seat', kin: 'dining table or sofa' }[bond]}): ${list(dirs.map((d) => PALACE_EN[d]))}.`,
  noShared: 'No direction is good for both of you, so give each person their own best direction to face.',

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
  taksa: (me, o, place) => `In ${me}'s ทักษา, ${o}'s birth day falls on ${place} (${EN.place[place].en}): ${o} ${EN.place[place].text}.`,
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

  kootaName: (k) => k,
  varna: (b, g) => `${VARNA[b]} and ${VARNA[g]}: spiritual outlook`,
  vashya: (b, g) => `${VASHYA[b]} (${VASHYA_EN[b]}) and ${VASHYA[g]} (${VASHYA_EN[g]}): who draws whom`,
  tara: (b, g) => `${TARAS[b].name} and ${TARAS[g].name}: the luck each star brings the other`,
  yoni: (b, g) => `${YONI[b]} and ${YONI[g]}: physical and instinctive match`,
  maitri: (b, g) => `${b} and ${g}, the Moon-sign lords: how your minds get on`,
  gana: (b, g) => `${GANA[b]} (${GANA_EN[b]}) and ${GANA[g]} (${GANA_EN[g]}): temperament`,
  bhakoot: (n) => `Moon signs ${n === 1 ? 'the same' : n === 7 ? 'opposite' : `${Math.min(n, 14 - n)} and ${Math.max(n, 14 - n)} from each other`}: family welfare and money`,
  nadi: (b, g) => `${NADI[b]} and ${NADI[g]}: health and children`,
  moonStars: (boy, nb, sb, girl, ng, sg) => `Moon stars: ${boy} ${NAKSHATRAS[nb]} in ${RASHI[sb]} (${V_SIGN_EN[sb]}), ${girl} ${NAKSHATRAS[ng]} in ${RASHI[sg]} (${V_SIGN_EN[sg]}).`,
  groomSide: (boy) => `The kootas are written for a bride and groom; ${boy} is read on the groom's side here.`,
  kootaLine: (name, got, max, text) => `${name} ${got} of ${max}: ${text}.`,
  nadiDosha: 'Nadi dosha: both Moons share one nadi. Tradition treats this seriously, though an astrologer may find it cancelled (for example when both share the same Moon sign and lord).',
  bhakootDosha: 'Bhakoot dosha: the Moon signs sit at a hard distance. It is often cancelled when the two Moon-sign lords are the same or friends.',
  gunaHead: (total, level) => `${total} of 36 gunas: ${{ excellent: 'excellent', good: 'very good', mixed: 'middling', hard: 'below the usual mark' }[level]}`,
  workHead: (got) => `${got} of 21 on the working kootas`,
  workNote: 'Ashtakoota is made for marriage. For a working match, astrologers look mainly at Tara (luck), Graha Maitri (how minds get on), Gana (temperament) and Bhakoot (money together).',
  kinHead: (got) => `${got} of 21 on the kootas for goodwill and temperament`,
  kinNote: 'Ashtakoota is made for marriage. For family and friends, astrologers look mainly at Tara (luck), Graha Maitri (how minds get on), Gana (temperament) and Bhakoot (how you prosper together).',
  mangalBoth: 'Both have Mangal (Mars) dosha, so tradition says it cancels out between you.',
  mangalOne: (has, not) => `${has} has Mangal (Mars) dosha and ${not} does not: the usual warning before marriage. Many astrologers ask for remedies or look for cancellations.`,

  point: (k) => (k === 'Ascendant' ? 'rising sign' : k === 'Midheaven' ? 'Midheaven (career point)' : k),
  aspectVerb: { Conjunction: 'meets', Opposition: 'faces', Trine: 'flows with', Square: 'squares', Sextile: 'helps', Quincunx: 'is awkward with' },
  aspectName: (n) => n.toLowerCase(),
  contact: (a, pa, verb, b, pb, name, orb) => `${a}'s ${pa} ${verb} ${b}'s ${pb} (${name}, ${orb}° from exact).`,
  lighter: (n, easy) => `${n} lighter contacts, ${easy ? 'mostly easy' : 'mostly tense'} on balance.`,
  sameElement: (body, el) => `Both ${body}s are in ${el} signs: the same ${body === 'Sun' ? 'drive' : 'emotional needs'}.`,
  complement: (body, x, y) => `${body}s in ${x} and ${y} signs, elements that feed each other.`,
  fewContacts: 'Few close contacts between the two charts: the bond depends more on shared aims than on chemistry.',
  noTimes: 'Without both birth times the Moon can be a few degrees out and the rising sign is left out.',

  numberHead: (what, a, na, b, nb) => `${what}: ${a} ${na}, ${b} ${nb}`,
  sameNumber: (h) => `${h}. The same number: you see the world alike, and share the same weak spots.`,
  sameFamily: (h, fam) => `${h}. The same number family (${fam}): a natural fit.`,
  diffFamily: (h, x, y) => `${h}. Different number families: ${x} is about ${THEME[x]}, ${y} about ${THEME[y]}. You learn from the difference, but it takes give and take.`,
  numberLabel: { lifePath: 'Life Path', birthday: 'Birthday number', expression: 'Expression (from the full name)', soul: 'Soul Urge (what the heart wants)' },
  addNames: (names) => `To compare name numbers too, add the full birth name of ${list(names)} on the Numerology page.`,
  sameYear: (n, y) => `Both are in Personal Year ${n} in ${y}, a year of ${THEME[n]}: you are in step.`,
  yearNote: (y, a, pa, b, pb) => `In ${y}, ${a} is in Personal Year ${pa} (${THEME[pa]}) and ${b} in ${pb} (${THEME[pb]}).`,
}

export const MATCH_WORDS: Record<Lang, MatchWords> = { en: EN, th: TH }
