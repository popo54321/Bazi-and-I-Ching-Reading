// Korean Saju's words on the Compatibility page (궁합). match/words.ts and match/plainView.ts take
// these fields into their word sets (MatchWords, MatchPlainWords).
import type { Element } from '../../core/ganzhi/index.ts'
import { elKo } from './korean.ts'

/** Which of the four elements a chart's strongest element is to the other person. */
export type SajuNeed = '용신' | '희신' | '기신' | '구신'

export interface SajuMatchWords {
  yong: (other: string, e: Element, me: string) => string
  hui: (other: string, e: Element, me: string) => string
  gi: (other: string, e: Element, me: string) => string
  gu: (other: string, e: Element, me: string) => string
  outer: (x: string, y: string, group: string | null) => string
  innerStem: (x: string, y: string) => string
  innerBranch: (love: boolean, x: string, y: string, group: string) => string
}

export interface SajuMatchPlainWords {
  saju: Record<SajuNeed, (other: string, me: string) => string>
  sajuTerm: (other: string, me: string, e: Element, need: SajuNeed) => string
  outerTerm: (x: string, y: string, group: string | null) => string
  innerStem: string
  innerStemTerm: (x: string, y: string) => string
  innerBranchTerm: (x: string, y: string, love: boolean, group: string) => string
}

export const SAJU_MATCH_EN: SajuMatchWords = {
  yong: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 용신 (the element that helps most): a strong support.`,
  hui: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 희신 (the helping element).`,
  gi: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 기신 (the element that works against): ${me} can feel worn down.`,
  gu: (o, e, me) => `${o}'s chart is strongest in ${elKo(e)}, ${me}'s 구신 (feeds what works against).`,
  outer: (x, y, g) => `겉궁합 (the outer match, by birth-year animal): ${x} and ${y} ${g === null ? 'have no special link' : `are ${g}`}.`,
  innerStem: (x, y) => `속궁합 (the inner match, by day pillar): the day stems ${x} and ${y} form 천간합 (天干合), a close natural bond.`,
  innerBranch: (love, x, y, g) => `속궁합: the day branches (${love ? 'the spouse seat 배우자궁' : 'the private self'}) ${x} and ${y} are ${g}.`,
}

export const SAJU_MATCH_PLAIN_EN: SajuMatchPlainWords = {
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
}
