// Hindu astrology's words on the Compatibility page. match/words.ts and match/plainView.ts
// take these fields into their word sets (MatchWords, MatchPlainWords).
import type { MatchTone } from '../../core/tone/index.ts'
import { TARAS } from './panchang.ts'
import { NAKSHATRAS, RASHI, SIGN_EN as V_SIGN_EN, type Graha } from './vedic.ts'

export type KootaId = 'Varna' | 'Vashya' | 'Tara' | 'Yoni' | 'Graha Maitri' | 'Gana' | 'Bhakoot' | 'Nadi'

export const VARNA = ['Kshatriya', 'Vaishya', 'Shudra', 'Brahmin'] as const
export const VASHYA = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'] as const
const VASHYA_EN = ['four-footed', 'human', 'water', 'wild', 'insect'] as const
export const YONI = ['Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion'] as const
export const GANA = ['Deva', 'Manushya', 'Rakshasa'] as const
const GANA_EN = ['divine', 'human', 'fierce'] as const
export const NADI = ['Adi', 'Madhya', 'Antya'] as const

export interface VedicMatchWords {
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
}

/** The plain words the page shows first, with the art's term kept apart. */
export interface VedicMatchPlainWords {
  moonStars: string
  groomSide: (boy: string) => string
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
}

export const VEDIC_MATCH_EN: VedicMatchWords = {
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
}

export const VEDIC_MATCH_PLAIN_EN: VedicMatchPlainWords = {
  groomSide: (boy) => `The old rules are written for a bride and groom, so ${boy} is read on the groom's side here.`,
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
}
