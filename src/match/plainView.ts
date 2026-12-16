// Plain words for the Compatibility page (ROADMAP 8e): every point on an art card
// leads with what it means for the two people, in everyday words, and the art's
// own term follows in small grey type. Same idea as src/systems/*/plainView.ts.
// The full traditional lines stay in words.ts and words.th.ts: they sit under
// "Details" on the page, and "Copy for Claude" prints the English ones unchanged.
// The Thai is in plainView.th.ts.
import type { Element, TenGod } from '../core/ganzhi'
import { TEN_GOD_EN } from '../core/ganzhi'
import type { MansionStar } from '../systems/flyingstars/flyingstars'
import { MANSION_TEXT } from '../systems/flyingstars/texts'
import type { Relation } from '../systems/ninestar/ninestar'
import { THEME } from '../systems/numerology/texts'
import { elKo } from '../systems/saju/korean'
import { DAY_PLANET_TH, SIGN_EN as THAI_SIGN_EN, S } from '../systems/thai/thai'
import { TARAS } from '../systems/vedic/panchang'
import type { Graha } from '../systems/vedic/vedic'
import type { Aspect } from '../systems/western/western'
import type { PalaceName } from '../systems/ziwei/ziwei'
import type { Lang } from '../i18n/lang'
import { GANA, NADI, VARNA, VASHYA, YONI, type BranchKind, type KootaId, type PairKind, type SignKind, type TaksaPlace } from './words'
import { TH } from './plainView.th'
import type { ArtId } from '../arts/types'

type Hua = '祿' | '權' | '科' | '忌'
export type SajuNeed = '용신' | '희신' | '기신' | '구신'

export interface MatchPlainWords {
  // The page
  looksAt: (method: string) => string
  details: (art: string) => string
  compared: (method: string) => string
  method: Record<ArtId, string> & { vedicWork: string; westernWork: string; vedicKin: string; westernKin: string }

  // Bazi and Saju: branches, stems and elements
  branch: Record<BranchKind, string>
  branchTerm: Record<BranchKind, string>
  dayBranch: (love: boolean, kind: BranchKind) => string
  dayTerm: (x: string, y: string, love: boolean, kind: BranchKind) => string
  yearAnimals: (x: string, y: string, kind: BranchKind) => string
  yearTerm: (x: string, y: string, kind: BranchKind) => string
  stemCombine: string
  stemCombineTerm: (x: string, y: string, made: string) => string
  stemClash: string
  stemClashTerm: (x: string, y: string) => string
  godTail: (tail: string) => string
  godTerm: (me: string, other: string, g: TenGod) => string
  wifeMain: (me: string, other: string) => string
  wife: (me: string, other: string) => string
  husbandMain: (me: string, other: string) => string
  husband: (me: string, other: string) => string
  supply: (good: boolean, other: string, me: string) => string
  supplyTerm: (good: boolean, other: string, me: string, el: string) => string
  saju: Record<SajuNeed, (other: string, me: string) => string>
  sajuTerm: (other: string, me: string, e: Element, need: SajuNeed) => string
  outerTerm: (x: string, y: string, group: string | null) => string
  innerStem: string
  innerStemTerm: (x: string, y: string) => string
  innerBranchTerm: (x: string, y: string, love: boolean, group: string) => string

  // Nine Star Ki
  starWhere: { main: string; month: string }
  rel: Record<Relation, (a: string, b: string) => string>
  starLine: (where: string, rel: string) => string
  starTerm: (main: boolean, x: string, y: string, r: Relation) => string

  // Zi Wei
  area: Record<PalaceName, string>
  hua: Record<Hua, (other: string, me: string, area: string) => string>
  jiMing: (other: string, me: string) => string
  luKey: string
  huaTerm: (stem: string, star: string, hua: Hua, me: string, p: PalaceName) => string
  mingOn: (other: string, me: string, love: boolean, area: string) => string
  mingTerm: (other: string, me: string, p: PalaceName) => string

  // Feng shui
  mansion: (m: MansionStar, good: boolean) => string
  mansionTerm: (ka: number, kb: number, m: MansionStar) => string
  sameGroup: string
  diffGroup: string
  groupTerm: (a: string, ga: 'East' | 'West', b: string, gb: 'East' | 'West') => string

  // Thai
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

  // Hindu
  moonStars: string
  groomSide: (boy: string) => string
  noTimes: string
  koota: Record<KootaId, string>
  kootaLine: (area: string, got: number, max: number, gotText: string) => string
  kootaTerm: (name: string, gotText: string, max: number, detail: string) => string
  kootaDetail: {
    varna: (b: number, g: number) => string
    vashya: (b: number, g: number) => string
    tara: (b: number, g: number) => string
    yoni: (b: number, g: number) => string
    maitri: (b: Graha, g: Graha) => string
    gana: (b: number, g: number) => string
    bhakoot: (n: number) => string
    nadi: (b: number, g: number) => string
  }
  fourChecks: (work: boolean) => string
  fourChecksTerm: string
  nadiDosha: string
  bhakootDosha: string
  mangalBoth: string
  mangalOne: (has: string, not: string) => string
  doshaTerm: { nadi: string; bhakoot: string; mangal: string }

  // Western
  point: Record<Aspect['a'], string>
  verb: Record<Aspect['name'], string>
  contact: (a: string, pa: string, verb: string, b: string, pb: string) => string
  contactTerm: (pa: string, name: string, pb: string, orb: string) => string
  lighter: (n: number, easy: boolean) => string
  lighterTerm: string
  sameElement: Record<'Sun' | 'Moon', string>
  complement: Record<'Sun' | 'Moon', string>
  elementTerm: (body: 'Sun' | 'Moon', x: string, y?: string) => string

  // Numerology
  numberLabel: { lifePath: string; birthday: string; expression: string; soul: string }
  sameNumber: (label: string) => string
  sameFamily: (label: string) => string
  diffFamily: (label: string, a: string, x: number, b: string, y: number) => string
  numberTerm: (what: string, na: string, nb: string, family?: string) => string
  sameYear: (n: number) => string
  yearNote: (a: string, pa: number, b: string, pb: number) => string
  phaseTerm: (y: number, pa: number, pb?: number) => string
}

const WEEKDAY: Record<S.DayPlanet, string> = { 1: 'Sunday', 2: 'Monday', 3: 'Tuesday', 4: 'Wednesday', 5: 'Thursday', 6: 'Friday', 7: 'Saturday', 8: 'Wednesday night' }
const BRANCH_FRAG: Record<BranchKind, string> = {
  same: 'you share the same rhythm and habits',
  combine: 'you bond very closely',
  trine: 'you pull in the same direction',
  clash: 'your instincts pull opposite ways, so expect sparks and sudden changes',
  harm: 'small hurts and misunderstandings can build up',
  punish: 'the same friction keeps coming back unless you talk it through',
  destroy: 'plans can come undone unless you agree the details',
  wonjin: 'you can irritate each other for no clear reason',
  none: 'there is neither help nor harm',
}
const ELEMENT_SIGN: Record<string, string> = { Fire: 'Fire', Earth: 'Earth', Air: 'Air', Water: 'Water' }

const EN: MatchPlainWords = {
  looksAt: (m) => `Looks at ${m}.`,
  details: (art) => `Details for ${art} readers`,
  compared: (m) => `Compared: ${m}.`,
  method: {
    bazi: 'how your birth elements fit together and what each of you brings the other',
    ziwei: 'which parts of each other’s lives you touch, for better or worse',
    flyingstars: 'your personal feng shui numbers and the directions that suit you both',
    ninestar: 'whether the elements of your birth stars feed or hold back each other',
    saju: 'your birth-year animals, how close you are deep down, and what each of you brings the other',
    thai: 'the weekdays you were born on and how you come across',
    vedic: 'eight checks on where your Moons were at birth, out of 36 points, and the Mars mark checked before marriage',
    vedicWork: 'the four checks on where your Moons were at birth that matter for work',
    vedicKin: 'the four checks on where your Moons were at birth that matter for temperament and goodwill',
    western: 'how the planets in your two charts meet: core self, feelings, love, drive and outward manner',
    westernWork: 'how the planets in your two charts meet: core self, thinking, luck, duty and career aims',
    westernKin: 'how the planets in your two charts meet: core self, feelings, thinking, luck and duty',
    numerology: 'the numbers from your birth dates and names, and the phase each of you is in this year',
  },

  branch: BRANCH_FRAG,
  branchTerm: { same: 'same branch', combine: '六合', trine: '三合', clash: '六沖', harm: '六害', punish: '刑', destroy: '破', wonjin: '원진 怨嗔', none: 'no link' },
  dayBranch: (love, k) => `${love ? 'At home and in private' : 'Day to day'}, ${BRANCH_FRAG[k]}.`,
  dayTerm: (x, y, love, k) => `day branches ${x} + ${y}: ${EN.branchTerm[k]}${love ? ', spouse palace 夫妻宮' : ''}`,
  yearAnimals: (x, y, k) => `By your birth-year animals, the ${x} and the ${y}, ${BRANCH_FRAG[k]}.`,
  yearTerm: (x, y, k) => `year branches ${x} + ${y}: ${EN.branchTerm[k]}`,
  stemCombine: 'You are naturally drawn to each other: your core elements fit together.',
  stemCombineTerm: (x, y, made) => `day masters ${x} + ${y}: 天干五合, making ${made}`,
  stemClash: 'You have different instincts about how and when to act.',
  stemClashTerm: (x, y) => `day masters ${x} + ${y}: 天干相沖`,
  godTail: (t) => `${t.charAt(0).toUpperCase()}${t.slice(1)}.`,
  godTerm: (me, o, g) => `Ten Gods: ${o} is ${me}'s ${TEN_GOD_EN[g]} ${g}`,
  wifeMain: (me, o) => `By the old rules, ${o} is just the partner ${me}'s chart looks for: steady care and a shared home.`,
  wife: (me, o) => `${me}'s chart is drawn to ${o}: warm and generous, but freedom-loving.`,
  husbandMain: (me, o) => `By the old rules, ${o} is just the partner ${me}'s chart looks for: respect, order and commitment.`,
  husband: (me, o) => `${me} feels a strong pull towards ${o}, with some pressure.`,
  supply: (good, o, me) => (good ? `${o} brings what ${me} lacks, so time together tops ${me} up.` : `${o} brings more of what ${me} already has too much of, so ${me} can feel crowded or drained.`),
  supplyTerm: (good, o, me, el) => `${o}'s strongest element, ${el}, is ${good ? `useful to ${me} (喜用神)` : `too much for ${me} (忌神)`}`,
  saju: {
    용신: (o, me) => `${o} brings the very thing ${me} needs most: strong support.`,
    희신: (o, me) => `${o} brings something that helps ${me}.`,
    기신: (o, me) => `${o} brings more of what wears ${me} down.`,
    구신: (o, me) => `${o} feeds what wears ${me} down.`,
  },
  sajuTerm: (o, me, e, need) => `${o}'s strongest element ${elKo(e)} is ${me}'s ${need}`,
  outerTerm: (x, y, g) => `겉궁합 (outer match): ${x} + ${y}${g ? `, ${g}` : ''}`,
  innerStem: 'Deep down you are naturally close: your core elements fit together.',
  innerStemTerm: (x, y) => `속궁합 (inner match): day stems ${x} + ${y}, 천간합 (天干合)`,
  innerBranchTerm: (x, y, love, g) => `속궁합 (inner match): day branches ${x} + ${y}, ${g}${love ? ', 배우자궁' : ''}`,

  starWhere: { main: 'In how you meet the world', month: 'In your inner natures' },
  rel: {
    same: () => 'you are alike: easy and familiar, with the same blind spots',
    'supports-you': (a, b) => `${b} feeds and supports ${a}`,
    'you-support': (a, b) => `${a} feeds and supports ${b}`,
    'you-control': (a, b) => `${a} can dominate ${b} without meaning to`,
    'controls-you': (a, b) => `${b} can dominate ${a}, so ${a} may feel pressed`,
  },
  starLine: (where, rel) => `${where}, ${rel}.`,
  starTerm: (main, x, y, r) => `${main ? '本命星 main stars' : '月命星 month stars'}: ${x} + ${y}, ${r === 'same' ? '比和' : r === 'supports-you' || r === 'you-support' ? '相生' : '相剋'}`,

  area: {
    命宮: 'life as a whole',
    兄弟: 'siblings and peers',
    夫妻: 'love',
    子女: 'children',
    財帛: 'money',
    疾厄: 'health',
    遷移: 'travel and life away from home',
    交友: 'friendships',
    官祿: 'work',
    田宅: 'home and property',
    福德: 'peace of mind',
    父母: 'parents',
  },
  hua: {
    祿: (o, me, area) => `${o} brings ${me} luck and money when it comes to ${area}.`,
    權: (o, me, area) => `${o} gives ${me} more drive and more say when it comes to ${area}.`,
    科: (o, me, area) => `${o} helps ${me}'s good name when it comes to ${area}.`,
    忌: (o, me, area) => `${o} can be a source of worry for ${me} when it comes to ${area}.`,
  },
  jiMing: (o, me) => `${o} can weigh on ${me} personally.`,
  luKey: 'This is where it counts for this bond.',
  huaTerm: (stem, star, hua, me, p) => `${stem} turns ${star} into 化${hua}, in ${me}'s ${p} palace`,
  mingOn: (o, me, love, area) => (love ? `${o} is the kind of partner ${me}'s chart looks for.` : `${o} is the kind of person ${me}'s chart looks for when it comes to ${area}.`),
  mingTerm: (o, me, p) => `${o}'s 命宮 on ${me}'s ${p} palace`,

  mansion: (m, good) =>
    good ? `Your personal feng shui numbers make a good pair for ${MANSION_PLAIN[m]}.` : `Your personal feng shui numbers make a poor pair: they can stir up ${MANSION_PLAIN[m]}.`,
  mansionTerm: (ka, kb, m) => `Gua ${ka} + ${kb}: ${MANSION_TEXT[m].zh} ${MANSION_TEXT[m].en}, 八宅`,
  sameGroup: 'The same directions suit you both, so a shared home or desk is easy to set up.',
  diffGroup: 'A direction that suits one of you rarely suits the other, so give each person their own spot.',
  groupTerm: (a, ga, b, gb) => (ga === gb ? `both ${ga} group, ${ga === 'East' ? '東四命' : '西四命'}` : `${a} ${ga} group, ${b} ${gb} group (東四命, 西四命)`),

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

  groomSide: (boy) => `The old rules are written for a bride and groom, so ${boy} is read on the groom's side here.`,
  noTimes: 'Without both birth times the Moon can be a few degrees out, and how you come across (the rising sign) is left out.',
  moonStars: 'The Hindu match compares your two Moons at birth: the star and the sign each one was in.',
  koota: {
    Varna: 'Outlook and values',
    Vashya: 'Who draws whom',
    Tara: 'The luck you bring each other',
    Yoni: 'Physical and instinctive match',
    'Graha Maitri': 'How your minds get on',
    Gana: 'Temperament',
    Bhakoot: 'Family life and money together',
    Nadi: 'Health and children',
  },
  kootaLine: (area, got, max, gotText) => `${area}: ${got >= max * 0.75 ? 'good' : got <= max * 0.25 ? 'weak' : 'fair'} (${gotText} of ${max}).`,
  kootaTerm: (name, gotText, max, detail) => `${name} ${gotText}/${max}: ${detail}`,
  kootaDetail: {
    varna: (b, g) => `${VARNA[b]} + ${VARNA[g]}`,
    vashya: (b, g) => `${VASHYA[b]} + ${VASHYA[g]}`,
    tara: (b, g) => `${TARAS[b].name} + ${TARAS[g].name}`,
    yoni: (b, g) => `${YONI[b]} + ${YONI[g]}`,
    maitri: (b, g) => `${b} + ${g}, the Moon-sign lords`,
    gana: (b, g) => `${GANA[b]} + ${GANA[g]}`,
    bhakoot: (n) => `Moon signs ${n === 1 ? 'the same' : n === 7 ? 'opposite' : `${Math.min(n, 14 - n)}/${Math.max(n, 14 - n)} apart`}`,
    nadi: (b, g) => `${NADI[b]} + ${NADI[g]}`,
  },
  fourChecks: (work) =>
    work
      ? 'The Hindu match is made for marriage. For people who work together, only four of its eight checks count: luck, how your minds get on, temperament and money together.'
      : 'The Hindu match is made for marriage. For family and friends, only four of its eight checks count: luck, how your minds get on, temperament and how you prosper together.',
  fourChecksTerm: 'Ashtakoota: Tara, Graha Maitri, Gana, Bhakoot',
  nadiDosha: 'Your two Moons fall in the same group, which the old rules link to health and children. An astrologer may find it cancelled.',
  bhakootDosha: 'Your Moon signs sit at an awkward distance, which the old rules link to strain over family life and money. It is often cancelled.',
  mangalBoth: 'You both have the Mars mark that the old rules check before marriage, so it cancels out between you.',
  mangalOne: (has, not) => `${has} has the Mars mark that the old rules check before marriage, and ${not} does not. It is the usual warning; many astrologers suggest remedies or look for what cancels it.`,
  doshaTerm: { nadi: 'Nadi dosha', bhakoot: 'Bhakoot dosha', mangal: 'Mangal dosha' },

  point: {
    Sun: 'core self',
    Moon: 'emotional side',
    Mercury: 'way of thinking',
    Venus: 'way of loving',
    Mars: 'drive',
    Jupiter: 'generosity',
    Saturn: 'sense of duty',
    Uranus: 'need for freedom',
    Neptune: 'dreams',
    Pluto: 'intensity',
    Node: 'life direction',
    Lilith: 'hidden side',
    Ascendant: 'outward manner',
    Midheaven: 'career direction',
  } as Record<Aspect['a'], string>,
  verb: { Conjunction: 'is bound up with', Opposition: 'pulls against', Trine: 'flows easily with', Square: 'grates against', Sextile: 'gets on well with', Quincunx: 'sits awkwardly with' },
  contact: (a, pa, verb, b, pb) => `${a}'s ${pa} ${verb} ${b}'s ${pb}.`,
  contactTerm: (pa, name, pb, orb) => `${pa} ${name} ${pb}, ${orb}°`,
  lighter: (n, easy) => `${n} smaller links between your charts, ${easy ? 'mostly easy' : 'mostly tense'}.`,
  lighterTerm: 'minor aspects',
  sameElement: { Sun: 'You share the same kind of drive.', Moon: 'You need the same things emotionally.' },
  complement: { Sun: 'Your kinds of drive suit each other.', Moon: 'Your emotional needs suit each other.' },
  elementTerm: (body, x, y) => `${body} signs: ${y ? `${ELEMENT_SIGN[x] ?? x} and ${ELEMENT_SIGN[y] ?? y}` : `both ${ELEMENT_SIGN[x] ?? x}`}`,

  numberLabel: { lifePath: 'Your paths in life', birthday: 'Your birthdays', expression: 'Your names', soul: 'What your hearts want' },
  sameNumber: (l) => `${l}: the same number, so you see things alike and share the same weak spots.`,
  sameFamily: (l) => `${l}: a natural fit.`,
  diffFamily: (l, a, x, b, y) => `${l}: different. ${a}'s is about ${THEME[x]}, ${b}'s about ${THEME[y]}. You learn from the difference, but it takes give and take.`,
  numberTerm: (what, na, nb, fam) => `${what} ${na} + ${nb}${fam ? `, ${fam} family` : ''}`,
  sameYear: (n) => `This year you are both in the same phase, a time of ${THEME[n]}, so you are in step.`,
  yearNote: (a, pa, b, pb) => `This year ${a} is in a time of ${THEME[pa]}, and ${b} in a time of ${THEME[pb]}.`,
  phaseTerm: (y, pa, pb) => `Personal Year ${pa}${pb === undefined ? '' : ` and ${pb}`} in ${y}`,
}

/** What each Eight Mansions star brings to a pair, to follow "a good pair for" or "stir up". */
const MANSION_PLAIN: Record<MansionStar, string> = {
  shengQi: 'success, money and drive',
  tianYi: 'health and help from kind people',
  yanNian: 'love, harmony at home and a long life together',
  fuWei: 'calm and steady growth',
  huoHai: 'small setbacks and petty quarrels',
  liuSha: 'gossip, wasted effort and trouble between you',
  wuGui: 'betrayal and accidents',
  jueMing: 'loss, illness and broken plans',
}

export const SIGN_TERM: Record<SignKind, string> = { kum: 'กุม', trikon: 'ตรีโกณ', yok: 'โยค', leng: 'เล็ง', hard: '6/8', next: '2/12' }

export const MATCH_PLAIN: Record<Lang, MatchPlainWords> = { en: EN, th: TH }
export { EN as PLAIN_EN }
