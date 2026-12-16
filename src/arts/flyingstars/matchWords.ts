// Flying Stars feng shui's words on the Compatibility page: the Eight Mansions Gua match.
// match/words.ts and match/plainView.ts take these fields into their word sets (MatchWords,
// MatchPlainWords).
import { PALACE_EN, type Palace } from '../../core/luoshu/index.ts'
import { andList as list } from '../../core/text/index.ts'
import type { Bond } from '../../match/kinds.ts'
import type { MansionStar } from './flyingstars.ts'
import { MANSION_TEXT } from './texts.ts'

export interface FlyingStarsMatchWords {
  mansionMeet: (a: string, ka: number, b: string, kb: number, m: MansionStar) => string
  sameGroup: (group: 'East' | 'West') => string
  diffGroup: (a: string, ga: 'East' | 'West', b: string, gb: 'East' | 'West') => string
  sharedDirs: (bond: Bond, dirs: Palace[]) => string
  noShared: string
}

/** The plain words the page shows first, with the art's term kept apart. */
export interface FlyingStarsMatchPlainWords {
  mansion: (m: MansionStar, good: boolean) => string
  mansionTerm: (ka: number, kb: number, m: MansionStar) => string
  sameGroup: string
  diffGroup: string
  groupTerm: (a: string, ga: 'East' | 'West', b: string, gb: 'East' | 'West') => string
}

export const FLYINGSTARS_MATCH_EN: FlyingStarsMatchWords = {
  mansionMeet: (a, ka, b, kb, m) => `${a} is Gua ${ka} and ${b} is Gua ${kb}: they meet as ${MANSION_TEXT[m].zh} (${MANSION_TEXT[m].en}), the star of ${MANSION_TEXT[m].text}.`,
  sameGroup: (g) => `Both are in the ${g} group, so the same directions suit you both.`,
  diffGroup: (a, ga, b, gb) => `${a} is in the ${ga} group and ${b} in the ${gb}: what suits one direction-wise rarely suits the other.`,
  sharedDirs: (bond, dirs) => `Directions good for both of you (for a shared ${{ love: 'bed head or sofa', work: 'desk or meeting seat', kin: 'dining table or sofa' }[bond]}): ${list(dirs.map((d) => PALACE_EN[d]))}.`,
  noShared: 'No direction is good for both of you, so give each person their own best direction to face.',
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

export const FLYINGSTARS_MATCH_PLAIN_EN: FlyingStarsMatchPlainWords = {
  mansion: (m, good) =>
    good ? `Your personal feng shui numbers make a good pair for ${MANSION_PLAIN[m]}.` : `Your personal feng shui numbers make a poor pair: they can stir up ${MANSION_PLAIN[m]}.`,
  mansionTerm: (ka, kb, m) => `Gua ${ka} + ${kb}: ${MANSION_TEXT[m].zh} ${MANSION_TEXT[m].en}, 八宅`,
  sameGroup: 'The same directions suit you both, so a shared home or desk is easy to set up.',
  diffGroup: 'A direction that suits one of you rarely suits the other, so give each person their own spot.',
  groupTerm: (a, ga, b, gb) => (ga === gb ? `both ${ga} group, ${ga === 'East' ? '東四命' : '西四命'}` : `${a} ${ga} group, ${b} ${gb} group (東四命, 西四命)`),
}
